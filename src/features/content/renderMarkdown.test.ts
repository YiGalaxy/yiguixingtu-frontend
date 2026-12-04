// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { renderMarkdown } from './renderMarkdown'

describe('renderMarkdown', () => {
  it('renders ordinary Markdown formatting', () => {
    expect(renderMarkdown('## 文章标题\n\n**重要内容**')).toContain('<h2>文章标题</h2>')
    expect(renderMarkdown('**重要内容**')).toContain('<strong>重要内容</strong>')
  })

  it('renders article image references as actual images', () => {
    const html = renderMarkdown('![文章配图](/media/story.webp)')
    expect(html).toContain('<img')
    expect(html).toContain('src=\"/media/story.webp\"')
    expect(html).toContain('alt=\"文章配图\"')
  })

  it('removes scriptable markup and unsafe links', () => {
    const html = renderMarkdown('<script>alert(1)</script><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">危险链接</a>')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('javascript:')
    expect(html).toContain('危险链接')
  })
})
