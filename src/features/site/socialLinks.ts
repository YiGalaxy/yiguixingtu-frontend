import type { SiteConfig } from '@/services/api/publicApi'

export const socialPlatforms = [
  { platform: 'qq', label: 'QQ', icon: 'fab fa-qq' },
  { platform: 'wechat', label: '微信', icon: 'fab fa-weixin' },
  { platform: 'bilibili', label: '哔哩哔哩', text: '哔' },
  { platform: 'x', label: 'X', text: 'X' },
  { platform: 'github', label: 'GitHub', icon: 'fab fa-github' },
  { platform: 'facebook', label: 'Facebook', icon: 'fab fa-facebook-f' },
]

export function socialUrl(value: string): string | undefined {
  const url = value.trim()
  if (!url || url === '#') return undefined
  if (/^\/(?!\/)/.test(url)) return url
  try {
    const parsed = new URL(url)
    return ['https:', 'http:', 'mailto:', 'tencent:'].includes(parsed.protocol) ? url : undefined
  } catch { return undefined }
}

export function socialFormLinks(links: SiteConfig['socialLinks'] = []): NonNullable<SiteConfig['socialLinks']> {
  const cloned = JSON.parse(JSON.stringify(links)) as NonNullable<SiteConfig['socialLinks']>
  return [...socialPlatforms.filter((item) => !cloned.some((link) => link.platform === item.platform))
    .map((item, index) => ({ platform: item.platform, label: item.label, url: '', sortOrder: index + 1, enabled: false })), ...cloned]
    .sort((a, b) => a.sortOrder - b.sortOrder)
}
