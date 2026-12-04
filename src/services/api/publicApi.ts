import { apiRequest } from './client'

export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  sortOrder: number
  enabled: boolean
}

export interface PublicPost {
  slug: string
  title: string
  excerpt: string
  category: string
  categorySlug?: string
  tags: string[]
  coverUrl: string
  publishedAt: string
  readMinutes: number
  authorName: string
}

export interface PageData<T> {
  items: T[]
  page: number
  size: number
  total: number
}

export interface SiteConfig {
  siteTitle?: string
  heroTitle?: string
  heroDescription?: string
  heroActionLabel?: string
  heroActionUrl?: string
  authorName?: string
  authorBio?: string
  contactEmail?: string
  location?: string
  socialLinks?: Array<{ platform: string; label: string; url: string; sortOrder: number; enabled: boolean }>
  footerLinks?: Array<{ label: string; url: string; sortOrder: number; enabled: boolean }>
  gallery?: Array<{ mediaId: number; title: string; description: string; sortOrder: number; enabled: boolean }>
  heroCharacters?: Array<{ name: string; imageMediaId: number; dialogue: string[]; sortOrder: number; enabled: boolean }>
  featuredPostSlugs?: string[]
}

export function getSite(): Promise<SiteConfig> {
  return apiRequest<SiteConfig>('/api/site')
}

export interface PostFilters {
  page?: number
  size?: number
  category?: string
  q?: string
  duration?: 'all' | 'short' | 'medium' | 'long'
  sort?: 'newest' | 'oldest' | 'shortest' | 'longest' | 'title'
  featured?: boolean
}

export function getCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/api/categories')
}

export function getPosts(filters: PostFilters = {}): Promise<PageData<PublicPost>> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') query.set(key, String(value))
  }
  return apiRequest<PageData<PublicPost>>(`/api/posts?${query.toString()}`)
}
