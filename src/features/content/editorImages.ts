export async function prepareEditorImage(file: File, original: boolean): Promise<File> {
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) throw new Error('请选择 PNG、JPEG、WebP 或 GIF 图片。')
  if (file.size > 10 * 1024 * 1024) throw new Error('单张图片不能超过 10 MB。')
  // Animated GIFs keep their frames; drawing them to canvas would flatten the animation.
  if (original || file.type === 'image/gif') return file
  if (typeof createImageBitmap !== 'function') throw new Error('当前浏览器不支持压缩，请选择原图插入或更换浏览器。')
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('图片压缩失败，请选择原图插入后重试。')
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error('图片压缩失败')), 'image/webp', .82))
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: blob.type })
  } finally { bitmap.close() }
}
