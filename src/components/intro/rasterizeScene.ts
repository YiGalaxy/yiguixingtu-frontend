export async function rasterizeScene(svg: SVGSVGElement, width: number, height: number): Promise<HTMLCanvasElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement
  const originals = [svg, ...svg.querySelectorAll<SVGElement>('*')]
  const copies = [clone, ...clone.querySelectorAll<SVGElement>('*')]
  const properties = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'color', 'transform', 'transform-origin', 'transform-box']
  originals.forEach((element, index) => {
    const copy = copies[index]
    if (!copy) return
    const style = getComputedStyle(element)
    properties.forEach((key) => copy.style.setProperty(key, style.getPropertyValue(key)))
    copy.style.setProperty('animation', 'none')
    copy.style.setProperty('transition', 'none')
  })
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const image = new Image()
  image.src = url
  try { await image.decode() } catch (error) { URL.revokeObjectURL(url); throw error }
  const scale = Math.min(window.devicePixelRatio || 1, 1.25)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const context = canvas.getContext('2d')
  if (!context) { URL.revokeObjectURL(url); throw new Error('Canvas unavailable') }
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  URL.revokeObjectURL(url)
  return canvas
}
