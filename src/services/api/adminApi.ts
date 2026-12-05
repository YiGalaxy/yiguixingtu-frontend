import { apiRequest, clearCsrfToken } from './client'
import type { AdminComment, AdminDashboard, AdminMessage, AdminPost, AdminPostSummary, AdminUser, Category, CategoryWrite, MediaAsset, PageData, PostWrite, SiteConfig, Tag, TagWrite } from './publicApi'

export function loginAdmin(username: string, password: string): Promise<AdminUser> {
  return apiRequest<AdminUser>('/api/admin/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) })
}

export async function logoutAdmin(): Promise<void> {
  await apiRequest<void>('/api/admin/auth/logout', { method: 'POST' })
  clearCsrfToken()
}

export function getCurrentAdmin(): Promise<AdminUser> {
  return apiRequest<AdminUser>('/api/admin/auth/me')
}

export function getAdminDashboard(): Promise<AdminDashboard> {
  return apiRequest<AdminDashboard>('/api/admin/dashboard')
}

export function getAdminPosts(filters: { page: number; size: number; status?: string; q?: string; categoryId?: number }): Promise<PageData<AdminPostSummary>> {
  const query = new URLSearchParams({ page: String(filters.page), size: String(filters.size) })
  if (filters.status) query.set('status', filters.status)
  if (filters.q) query.set('q', filters.q)
  if (filters.categoryId) query.set('categoryId', String(filters.categoryId))
  return apiRequest<PageData<AdminPostSummary>>(`/api/admin/posts?${query}`)
}

export function getAdminPost(postId: number): Promise<AdminPost> {
  return apiRequest<AdminPost>(`/api/admin/posts/${postId}`)
}

export function createAdminPost(data: PostWrite): Promise<AdminPost> {
  return apiRequest<AdminPost>('/api/admin/posts', { method: 'POST', body: JSON.stringify(data) })
}

export function updateAdminPost(postId: number, data: PostWrite): Promise<AdminPost> {
  return apiRequest<AdminPost>(`/api/admin/posts/${postId}`, { method: 'PUT', body: JSON.stringify(data) })
}

export function deleteAdminPost(postId: number): Promise<void> {
  return apiRequest<void>(`/api/admin/posts/${postId}`, { method: 'DELETE' })
}

export function updateAdminPostStatus(postId: number, status: PostWrite['status'], publishedAt?: string): Promise<AdminPost> {
  return apiRequest<AdminPost>(`/api/admin/posts/${postId}/status`, { method: 'PATCH', body: JSON.stringify({ status, publishedAt }) })
}

export function getAdminCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/api/admin/categories')
}

export function getAdminTags(): Promise<Tag[]> {
  return apiRequest<Tag[]>('/api/admin/tags')
}

export function createAdminCategory(data: CategoryWrite): Promise<Category> {
  return apiRequest<Category>('/api/admin/categories', { method: 'POST', body: JSON.stringify(data) })
}

export function updateAdminCategory(id: number, data: CategoryWrite): Promise<Category> {
  return apiRequest<Category>(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export function deleteAdminCategory(id: number): Promise<void> {
  return apiRequest<void>(`/api/admin/categories/${id}`, { method: 'DELETE' })
}

export function createAdminTag(data: TagWrite): Promise<Tag> {
  return apiRequest<Tag>('/api/admin/tags', { method: 'POST', body: JSON.stringify(data) })
}

export function updateAdminTag(id: number, data: TagWrite): Promise<Tag> {
  return apiRequest<Tag>(`/api/admin/tags/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export function deleteAdminTag(id: number): Promise<void> {
  return apiRequest<void>(`/api/admin/tags/${id}`, { method: 'DELETE' })
}

export function uploadAdminMedia(file: File, alt = ''): Promise<MediaAsset> {
  const form = new FormData()
  form.set('file', file)
  if (alt) form.set('alt', alt)
  return apiRequest<MediaAsset>('/api/admin/media', { method: 'POST', body: form })
}

export function getAdminMedia(filters: { page: number; size: number; q?: string }): Promise<PageData<MediaAsset>> {
  const query = new URLSearchParams({ page: String(filters.page), size: String(filters.size) })
  if (filters.q) query.set('q', filters.q)
  return apiRequest<PageData<MediaAsset>>(`/api/admin/media?${query}`)
}

export function deleteAdminMedia(mediaId: number): Promise<void> {
  return apiRequest<void>(`/api/admin/media/${mediaId}`, { method: 'DELETE' })
}

export function getAdminSiteSettings(): Promise<SiteConfig> {
  return apiRequest<SiteConfig>('/api/admin/site-settings')
}

export function updateAdminSiteSettings(settings: SiteConfig): Promise<SiteConfig> {
  return apiRequest<SiteConfig>('/api/admin/site-settings', { method: 'PUT', body: JSON.stringify(settings) })
}

export function getAdminMessages(filters: { page: number; size: number; source?: AdminMessage['source']; status?: AdminMessage['status'] }): Promise<PageData<AdminMessage>> {
  const query = new URLSearchParams({ page: String(filters.page), size: String(filters.size) })
  if (filters.source) query.set('source', filters.source)
  if (filters.status) query.set('status', filters.status)
  return apiRequest<PageData<AdminMessage>>(`/api/admin/messages?${query}`)
}

export function updateAdminMessage(messageId: number, update: { status?: AdminMessage['status']; adminNote?: string | null }): Promise<AdminMessage> {
  return apiRequest<AdminMessage>(`/api/admin/messages/${messageId}`, { method: 'PATCH', body: JSON.stringify(update) })
}

export function getAdminComments(filters: { page: number; size: number; status?: AdminComment['status'] }): Promise<PageData<AdminComment>> {
  const query = new URLSearchParams({ page: String(filters.page), size: String(filters.size) })
  if (filters.status) query.set('status', filters.status)
  return apiRequest<PageData<AdminComment>>(`/api/admin/comments?${query}`)
}

export function moderateAdminComment(commentId: number, status: Exclude<AdminComment['status'], 'pending'>): Promise<void> {
  return apiRequest<void>(`/api/admin/comments/${commentId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
}
