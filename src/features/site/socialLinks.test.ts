import { describe, expect, it } from 'vitest'
import { socialFormLinks, socialUrl } from './socialLinks'

describe('site social links', () => {
  it('keeps the original six icon destinations configurable while leaving empty ones disabled', () => {
    const links = socialFormLinks([{ platform: 'facebook', label: 'Facebook page', url: 'https://facebook.com/example', sortOrder: 2, enabled: true }])
    expect(links).toHaveLength(6)
    expect(links.find((link) => link.platform === 'facebook')).toMatchObject({ url: 'https://facebook.com/example', enabled: true })
    expect(links.find((link) => link.platform === 'qq')).toMatchObject({ url: '', enabled: false })
  })

  it('accepts web, mail, and same-site URLs but rejects script URLs', () => {
    expect(socialUrl('https://github.com/example')).toBe('https://github.com/example')
    expect(socialUrl('mailto:hello@example.com')).toBe('mailto:hello@example.com')
    expect(socialUrl('/contact')).toBe('/contact')
    expect(socialUrl('javascript:alert(1)')).toBeUndefined()
    expect(socialUrl('#')).toBeUndefined()
  })
})
