<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import MarkdownContent from './MarkdownContent.vue'
import { uploadAdminMedia } from '@/services/api/adminApi'
import { prepareEditorImage } from '@/features/content/editorImages'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string]; save: []; busy: [value: boolean] }>()
const source = ref<HTMLTextAreaElement>()
const picker = ref<HTMLInputElement>()
const mode = ref<'edit' | 'split' | 'preview'>('split')
const fullscreen = ref(false)
const dragging = ref(false)
const wrap = ref(true)
const preview = ref(props.modelValue)
const pendingFiles = ref<File[]>([])
const original = ref(false)
const uploading = ref(false)
const message = ref('')
const imageError = ref('')
const selection = ref({ start: 0, end: 0 })
const history = ref([props.modelValue])
const historyIndex = ref(0)
let applyingHistory = false
let previewTimer: ReturnType<typeof setTimeout>
const wordCount = computed(() => Array.from(props.modelValue.replace(/\s/g, '')).length)
watch(() => props.modelValue, (value) => {
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => { preview.value = value }, 100)
  if (!applyingHistory && history.value[historyIndex.value] !== value) {
    history.value = [...history.value.slice(0, historyIndex.value + 1), value].slice(-150)
    historyIndex.value = history.value.length - 1
  }
  applyingHistory = false
})
onBeforeUnmount(() => { clearTimeout(previewTimer) })
function rememberSelection(): void {
  if (source.value) selection.value = { start: source.value.selectionStart, end: source.value.selectionEnd }
}
async function insert(before: string, after = '', placeholder = '', line = false): Promise<void> {
  rememberSelection()
  let { start, end } = selection.value
  if (line) start = props.modelValue.lastIndexOf('\n', start - 1) + 1
  const selected = props.modelValue.slice(start, end) || placeholder
  emit('update:modelValue', props.modelValue.slice(0, start) + before + selected + after + props.modelValue.slice(end))
  await nextTick()
  source.value?.focus()
  source.value?.setSelectionRange(start + before.length, start + before.length + selected.length)
}
function undo(direction: number): void {
  const index = historyIndex.value + direction
  if (index < 0 || index >= history.value.length) return
  historyIndex.value = index
  applyingHistory = true
  emit('update:modelValue', history.value[index]!)
}
function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey) {
    const key = event.key.toLowerCase()
    if (['b', 'i', 'k', 's', 'z', 'y'].includes(key)) event.preventDefault()
    if (key === 'b') void insert('**', '**', '加粗文字')
    if (key === 'i') void insert('*', '*', '斜体文字')
    if (key === 'k') void insert('[', '](https://)', '链接文字')
    if (key === 's') emit('save')
    if (key === 'z') undo(event.shiftKey ? 1 : -1)
    if (key === 'y') undo(1)
  } else if (event.key === 'Tab') {
    event.preventDefault()
    void insert('  ')
  } else if (event.key === 'Escape') fullscreen.value = false
}
function chooseImages(files: File[]): void {
  if (uploading.value) return
  rememberSelection()
  const images = files.filter((file) => file.type.startsWith('image/'))
  if (!images.length) { message.value = '请选择图片文件。'; return }
  original.value = false
  imageError.value = ''
  pendingFiles.value = images
}
function onDrop(event: DragEvent): void {
  dragging.value = false
  if (event.dataTransfer?.files.length) { event.preventDefault(); chooseImages([...event.dataTransfer.files]) }
}
function onPaste(event: ClipboardEvent): void {
  const files = [...(event.clipboardData?.files || [])]
  if (files.some((file) => file.type.startsWith('image/'))) { event.preventDefault(); chooseImages(files) }
}
async function uploadImages(): Promise<void> {
  uploading.value = true
  emit('busy', true)
  imageError.value = ''
  const files = [...pendingFiles.value]
  try {
    for (let index = 0; index < files.length; index++) {
      const file = files[index]!
      message.value = `正在上传图片 ${index + 1}/${files.length}…`
      const prepared = await prepareEditorImage(file, original.value)
      const media = await uploadAdminMedia(prepared, file.name.replace(/\.[^.]+$/, ''))
      const range = selection.value
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[\[\]\\\r\n]/g, '')
      const markdown = `\n![${alt}](${media.url})\n`
      emit('update:modelValue', props.modelValue.slice(0, range.start) + markdown + props.modelValue.slice(range.end))
      await nextTick()
      const cursor = range.start + markdown.length
      selection.value = { start: cursor, end: cursor }
      source.value?.setSelectionRange(cursor, cursor)
      pendingFiles.value.shift()
    }
    message.value = original.value ? '图片已按原图上传并插入。' : '图片已压缩上传并插入；GIF 保留动画。'
  } catch (error) {
    imageError.value = error instanceof Error ? error.message : '图片上传失败，请重试。'
    message.value = imageError.value
  } finally {
    uploading.value = false
    emit('busy', false)
    if (!pendingFiles.value.length) source.value?.focus()
  }
}
</script>

<template>
  <section class="md-workspace" :class="{ 'md-fullscreen': fullscreen, 'md-is-dragging': dragging }" aria-label="Markdown 编辑器" @keydown="onKeydown" @dragover.prevent="dragging = true" @dragleave.self="dragging = false" @drop="onDrop">
    <header class="md-header"><div class="md-tabs" role="group" aria-label="编辑器布局"><button v-for="tab in ([['edit','编辑'],['split','双栏'],['preview','预览']] as const)" :key="tab[0]" type="button" :aria-pressed="mode === tab[0]" @click="mode = tab[0]">{{ tab[1] }}</button></div><div class="md-view-actions"><button type="button" :aria-pressed="wrap" @click="wrap = !wrap">自动换行</button><button type="button" :aria-pressed="fullscreen" @click="fullscreen = !fullscreen">{{ fullscreen ? '退出全屏' : '全屏写作' }}</button></div></header>
    <div class="md-toolbar" role="toolbar" aria-label="Markdown 格式工具">
      <button type="button" title="撤销 Ctrl+Z" aria-label="撤销" :disabled="historyIndex === 0" @click="undo(-1)">↶</button><button type="button" title="重做 Ctrl+Shift+Z" aria-label="重做" :disabled="historyIndex >= history.length - 1" @click="undo(1)">↷</button><span class="md-divider"></span>
      <button type="button" title="一级标题" @click="insert('# ', '', '标题', true)">H1</button><button type="button" title="二级标题" @click="insert('## ', '', '标题', true)">H2</button><button type="button" title="加粗 Ctrl+B" aria-label="加粗" @click="insert('**', '**', '加粗文字')"><b>B</b></button><button type="button" title="斜体 Ctrl+I" aria-label="斜体" @click="insert('*', '*', '斜体文字')"><i>I</i></button><button type="button" title="删除线" @click="insert('~~', '~~', '文字')"><s>S</s></button><span class="md-divider"></span>
      <button type="button" title="引用" @click="insert('> ', '', '引用文字', true)">引用</button><button type="button" title="无序列表" @click="insert('- ', '', '列表项', true)">• 列表</button><button type="button" title="有序列表" @click="insert('1. ', '', '列表项', true)">1. 列表</button><button type="button" title="代码块" @click="insert('\n```\n', '\n```\n', '代码')">代码</button><button type="button" title="表格" @click="insert('\n| 列 1 | 列 2 |\n| --- | --- |\n| 内容 | 内容 |\n')">表格</button><button type="button" title="插入链接 Ctrl+K" @click="insert('[', '](https://)', '链接文字')">链接</button><button type="button" :disabled="uploading" @click="rememberSelection(); picker?.click()">{{ uploading ? '上传中…' : '插入图片' }}</button>
      <input ref="picker" class="md-file-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple @change="chooseImages([...(($event.target as HTMLInputElement).files || [])]); ($event.target as HTMLInputElement).value = ''" />
    </div>
    <div class="md-panes" :class="`md-mode-${mode}`">
      <div v-show="mode !== 'preview'" class="md-source-pane"><div class="md-pane-label">MARKDOWN <span>可拖入或粘贴图片</span></div><textarea id="post-body" ref="source" :value="modelValue" class="md-textarea" :wrap="wrap ? 'soft' : 'off'" aria-label="Markdown 正文" spellcheck="false" placeholder="从这里开始写作…&#10;&#10;## 标题&#10;支持拖入图片、粘贴图片以及工具栏快捷插入。" @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)" @select="rememberSelection" @click="rememberSelection" @keyup="rememberSelection" @paste="onPaste" /></div>
      <div v-show="mode !== 'edit'" class="md-preview-pane"><div class="md-pane-label">实时预览</div><div class="md-preview-content"><MarkdownContent v-if="preview.trim()" :markdown="preview" /><div v-else class="md-preview-empty">开始写作后，预览会在这里同步显示。</div></div></div>
    </div>
    <footer class="md-status"><span>{{ wordCount.toLocaleString('zh-CN') }} 字 · 约 {{ Math.max(1, Math.ceil(wordCount / 400)) }} 分钟阅读</span><span>Ctrl / ⌘ + S 保存草稿</span></footer>
    <p v-if="message" class="md-upload-message" role="status">{{ message }}</p>
    <div v-if="dragging" class="md-drop-hint">松开鼠标，上传并插入图片</div>
  </section>
  <Teleport to="body"><div v-if="pendingFiles.length" class="md-image-overlay" @keydown.esc="!uploading && (pendingFiles = [])"><section class="md-image-dialog" role="dialog" aria-modal="true" aria-labelledby="image-insert-title"><h2 id="image-insert-title">插入图片</h2><p>已选择 {{ pendingFiles.length }} 张图片。默认压缩为 WebP，最长边 1800 像素；GIF 保留动画。</p><label><input v-model="original" type="checkbox" :disabled="uploading" />以原图插入（保留原始文件）</label><p v-if="imageError" role="alert">{{ imageError }}</p><div><button type="button" :disabled="uploading" @click="pendingFiles = []">取消</button><button type="button" :disabled="uploading" autofocus @click="uploadImages">{{ uploading ? '正在上传…' : original ? '原图插入' : '压缩后插入' }}</button></div></section></div></Teleport>
</template>

<style scoped>
.md-workspace { position: relative; border: 1px solid #444; background: #101115; overflow: hidden; }
.md-header, .md-toolbar, .md-status, .md-view-actions, .md-tabs { display: flex; align-items: center; gap: 6px; }
.md-header { justify-content: space-between; padding: 10px 12px; border-bottom: 1px solid #333; flex-wrap: wrap; }
.md-workspace button { min-height: 34px; padding: 5px 9px; border: 1px solid transparent; background: transparent; color: #ddd; cursor: pointer; border-radius: 2px; font-size: 13px; }
.md-workspace button:hover { background: #303139; color: white; }
.md-workspace button[aria-pressed=true] { border-color: #8e7bff; background: #30275b; color: #fff; }
.md-workspace button:disabled { opacity: .35; cursor: default; }
.md-toolbar { flex-wrap: wrap; gap: 2px; padding: 8px; border-bottom: 1px solid #333; }
.md-divider { height: 20px; width: 1px; margin: 0 5px; background: #444; }
.md-file-input { display: none; }
.md-panes { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); height: clamp(450px, 65vh, 850px); }
.md-mode-edit, .md-mode-preview { grid-template-columns: minmax(0,1fr); }
.md-source-pane, .md-preview-pane { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.md-preview-pane { border-left: 1px solid #41434c; background: #faf9f7; }
.md-pane-label { padding: 8px 14px; font-size: 11px; letter-spacing: .06em; color: #aaa; border-bottom: 1px solid #333; }
.md-pane-label span { float: right; letter-spacing: 0; }
.md-preview-pane .md-pane-label { color: #666; border-color: #e0dfdc; background: #f0efed; }
.md-textarea { display: block; flex: 1; width: 100%; min-height: 0; resize: none; border: 0; padding: 22px; background: #111217; color: #efefef; outline-offset: -2px; font: 15px/1.9 Consolas, 'Microsoft YaHei', monospace; tab-size: 2; }
.md-preview-content { overflow: auto; padding: 22px; color: #27252c; font-size: 16px; line-height: 1.85; flex: 1; }
.md-preview-content :deep(.markdown-content) { color: #27252c; overflow-wrap: anywhere; }
.md-preview-content :deep(.markdown-content :is(h1,h2,h3,h4,h5,h6,p,li,blockquote,table)) { color: #27252c; }
.md-preview-content :deep(h1) { font-size: 1.9em; }.md-preview-content :deep(h2) { font-size: 1.5em; }.md-preview-content :deep(a) { color: #4936b5; }
.md-preview-content :deep(pre) { padding: 16px; background: #eeedf0; color: #2b2638; overflow: auto; }.md-preview-content :deep(code) { color: #4a2ca1; background: #eeedf0; }.md-preview-content :deep(img) { max-width: 100%; height: auto; }
.md-preview-empty { color: #666; padding: 30px 0; text-align: center; }
.md-status { justify-content: space-between; flex-wrap: wrap; padding: 9px 14px; border-top: 1px solid #333; color: #b6b6bf; font-size: 12px; }
.md-upload-message { padding: 10px 14px; color: #dfd7ff; margin: 0; font-size: 13px; }
.md-fullscreen { position: fixed; inset: 12px; z-index: 21000; display: flex; flex-direction: column; box-shadow: 0 0 0 20px #08090bf0; }
.md-fullscreen .md-panes { flex: 1; height: auto; min-height: 0; }
.md-drop-hint { position: absolute; inset: 80px 15px 50px; display: grid; place-items: center; border: 2px dashed #aa98ff; background: #1d183bf2; color: #fff; pointer-events: none; font-size: 20px; }
.md-image-overlay { position: fixed; inset: 0; z-index: 22000; background: #000a; display: grid; place-items: center; padding: 20px; }
.md-image-dialog { width: min(100%,480px); padding: 28px; border: 1px solid #aaa; background: #111217; color: #fff; box-shadow: 6px 6px 0 #000; }
.md-image-dialog h2 { color: #fff; font-size: 23px; }.md-image-dialog p { color: #ccc; line-height: 1.8; }.md-image-dialog label { display: flex; align-items: center; gap: 10px; margin: 22px 0; }
.md-image-dialog > div { display: flex; justify-content: flex-end; gap: 12px; }.md-image-dialog button { padding: 8px 16px; border: 1px solid #777; background: #252230; color: #fff; cursor: pointer; }.md-image-dialog button:last-child { background: #5f41ff; }
@media(max-width: 900px) { .md-panes.md-mode-split { grid-template-columns: minmax(0,1fr); grid-template-rows: 1fr 1fr; height: 850px; }.md-preview-pane { border-left: 0; border-top: 1px solid #444; }.md-fullscreen .md-mode-split { height: auto; }.md-status { font-size: 11px; } }
</style>
