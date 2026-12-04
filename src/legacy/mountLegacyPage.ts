import { onBeforeUnmount } from 'vue'

type LegacyPageOptions = { bodyClass: string; title: string; scripts: string[] }
type ComicGalleryWindow = Window & { initComicGallery?: () => (() => void) | void }

const loaded = new Set<string>()
const assetVersion = '20261204-2'

function loadScript(src: string): Promise<void> {
  if (loaded.has(src)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const versionedSrc = src.startsWith('/assets/js/')
      ? `${src}${src.includes('?') ? '&' : '?'}v=${assetVersion}`
      : src
    script.src = versionedSrc
    script.onload = () => { loaded.add(src); resolve() }
    script.onerror = () => reject(new Error(`Failed to load ${src}`))
    document.body.appendChild(script)
  })
}

export function mountLegacyPage(options: LegacyPageOptions) {
  document.body.className = options.bodyClass
  document.title = options.title
  let cleanupComicGallery: (() => void) | undefined
  onBeforeUnmount(() => {
    cleanupComicGallery?.()
    document.body.className = ''
  })

  void (async () => {
    for (const src of options.scripts) {
      try { await loadScript(src) } catch (error) { console.error(error) }
    }
    cleanupComicGallery = (window as ComicGalleryWindow).initComicGallery?.() || undefined
    window.dispatchEvent(new CustomEvent('legacy-page-mounted', { detail: { bodyClass: options.bodyClass } }))
  })()
}
