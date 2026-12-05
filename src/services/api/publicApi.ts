import { apiRequest } from './client'

export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  sortOrder: number
  enabled: boolean
}

export interface PublicSiteStats {
  publishedArticles: number
  categoryCount: number
  notes: number
  pageViews: number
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
  authorName: string
}

export interface PostDetail extends PublicPost {
  bodyMarkdown: string
  quote?: string
  seoTitle?: string
  seoDescription?: string
}

export interface PublicComment {
  id: number
  postSlug: string
  name: string
  body: string
  createdAt: string
}

export interface CommentSubmission {
  name: string
  email?: string
  body: string
}

export interface SubmissionResult {
  id: number
  status: 'pending' | 'new'
  message: string
}

export interface AdminMessage {
  id: number
  source: 'guestbook' | 'contact'
  name: string
  email?: string | null
  subject: string
  body: string
  status: 'new' | 'in_progress' | 'resolved' | 'spam'
  adminNote?: string | null
  createdAt: string
}

export interface AdminComment extends PublicComment {
  email?: string | null
  postTitle: string
  status: 'pending' | 'approved' | 'rejected' | 'spam'
}

export interface AdminDashboard {
  publishedPosts: number
  drafts: number
  pendingComments: number
  newMessages: number
}

export interface AdminUser {
  id: number
  username: string
  displayName: string
  role: 'ADMIN'
}

export interface AdminPostSummary extends PublicPost {
  id: number
  status: 'draft' | 'published' | 'archived'
  visibility: 'public' | 'private'
  updatedAt: string
}

export interface AdminPost extends PostDetail {
  id: number
  status: 'draft' | 'published' | 'archived'
  visibility: 'public' | 'private'
  featuredOrder?: number | null
  categoryId?: number | null
  tagIds?: number[]
  coverMediaId?: number | null
  updatedAt: string
}

export interface PostWrite {
  title: string
  slug?: string
  excerpt?: string
  bodyMarkdown: string
  quote?: string
  coverMediaId?: number | null
  categoryId?: number | null
  tagIds?: number[]
  status: 'draft' | 'published' | 'archived'
  visibility: 'public' | 'private'
  publishedAt?: string | null
  featuredOrder?: number | null
  seoTitle?: string
  seoDescription?: string
}

export interface Tag {
  id: number
  name: string
  slug: string
  description: string
  sortOrder: number
  enabled: boolean
}

export interface CategoryWrite {
  name: string
  slug: string
  description?: string
  sortOrder?: number
  enabled?: boolean
}

export interface TagWrite {
  name: string
  slug: string
  description?: string
  sortOrder?: number
  enabled?: boolean
}

export interface MediaAsset {
  id: number
  url: string
  fileName: string
  mimeType: string
  sizeBytes: number
  width?: number | null
  height?: number | null
  alt: string
  createdAt: string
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
  gallery?: Array<{ mediaId: number; url?: string; title: string; description: string; sortOrder: number; enabled: boolean }>
  featuredPostSlugs?: string[]
  homeTestimonials?: Array<{ name: string; text: string; sortOrder: number; enabled: boolean }>
}

export interface PublicMessageWrite {
  source: 'guestbook' | 'contact'
  name: string
  email?: string | null
  subject: string
  body: string
}

export function getSite(): Promise<SiteConfig> {
  return apiRequest<SiteConfig>('/api/site')
}

export function getPublicSiteStats(): Promise<PublicSiteStats> {
  return apiRequest<PublicSiteStats>('/api/site/stats')
}

export function recordPublicPageView(): Promise<void> {
  return apiRequest<void>('/api/site/stats/views', { method: 'POST' })
}

export function submitPublicMessage(message: PublicMessageWrite): Promise<SubmissionResult> {
  return apiRequest<SubmissionResult>('/api/messages', { method: 'POST', body: JSON.stringify(message) })
}

export function getPost(slug: string): Promise<PostDetail> {
  return apiRequest<PostDetail>(`/api/posts/${encodeURIComponent(slug)}`)
}

export function getComments(slug: string, page = 1): Promise<PageData<PublicComment>> {
  return apiRequest<PageData<PublicComment>>(`/api/posts/${encodeURIComponent(slug)}/comments?page=${page}&size=20`)
}

export function submitComment(slug: string, comment: CommentSubmission): Promise<SubmissionResult> {
  return apiRequest<SubmissionResult>(`/api/posts/${encodeURIComponent(slug)}/comments`, {
    method: 'POST',
    body: JSON.stringify(comment),
  })
}

export interface PostFilters {
  page?: number
  size?: number
  category?: string
  q?: string
  sort?: 'newest' | 'oldest' | 'title'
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
