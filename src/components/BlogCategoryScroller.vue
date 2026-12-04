<template>
  <nav class="blog-category-scroller" aria-label="文章分类">
    <button class="category-arrow" type="button" aria-label="向左滑动一个分类"
      aria-controls="blog-category-viewport" :disabled="atStart" @click="slide(-1)">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 5 7 12l7 7M7 12h13" />
      </svg>
    </button>
    <div id="blog-category-viewport" ref="viewport" class="blog-category-tabs"
      :class="{ 'is-dragging': dragging }" @scroll.passive="updateEdges"
      @pointerdown="startDrag" @pointermove="drag" @pointerup="endDrag"
      @pointercancel="endDrag" @dragstart.prevent @click.capture="guardClick"
      @focusin="revealFocusedCategory">
      <a v-for="category in categories" :key="category.slug" class="blog-cat-tab"
        :class="{ active: category.slug === currentCategory }"
        :aria-current="category.slug === currentCategory ? 'page' : undefined"
        :href="categoryHref(category.slug)" draggable="false">
        {{ category.label }}
      </a>
    </div>
    <button class="category-arrow" type="button" aria-label="向右滑动一个分类"
      aria-controls="blog-category-viewport" :disabled="atEnd" @click="slide(1)">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m10 5 7 7-7 7M17 12H4" />
      </svg>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const categories = ref([{ slug: '', label: '全部' }])
const currentCategory = new URLSearchParams(window.location.search).get('category') || ''
const viewport = ref<HTMLDivElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
const dragging = ref(false)
let pointer: { id: number; x: number; scroll: number } | null = null
let suppressClick = false
let resizeObserver: ResizeObserver | undefined

function categoryHref(slug: string) {
  const query = new URLSearchParams(window.location.search)
  if (slug) query.set('category', slug)
  else query.delete('category')
  query.delete('page')
  const value = query.toString()
  return `/blog${value ? `?${value}` : ''}`
}

function updateEdges() {
  const el = viewport.value
  if (!el) return
  atStart.value = el.scrollLeft <= 1
  atEnd.value = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1
}

function slide(direction: number) {
  const el = viewport.value
  if (!el) return
  const tabs = el.querySelectorAll<HTMLElement>('.blog-cat-tab')
  const step = tabs[1].offsetLeft - tabs[0].offsetLeft
  el.scrollBy({
    left: direction * step,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

function startDrag(event: PointerEvent) {
  suppressClick = false
  if (event.pointerType !== 'mouse' || event.button !== 0 || !viewport.value) return
  pointer = { id: event.pointerId, x: event.clientX, scroll: viewport.value.scrollLeft }
}

function drag(event: PointerEvent) {
  const el = viewport.value
  if (!pointer || pointer.id !== event.pointerId || !el) return
  const distance = event.clientX - pointer.x
  if (!dragging.value && Math.abs(distance) < 6) return
  if (!dragging.value) {
    dragging.value = true
    suppressClick = true
    el.setPointerCapture(event.pointerId)
  }
  event.preventDefault()
  el.scrollLeft = pointer.scroll - distance
}

function endDrag(event: PointerEvent) {
  if (pointer?.id !== event.pointerId) return
  if (viewport.value?.hasPointerCapture(event.pointerId)) {
    viewport.value.releasePointerCapture(event.pointerId)
  }
  pointer = null
  dragging.value = false
}

function guardClick(event: MouseEvent) {
  if (!suppressClick || event.detail === 0) return
  event.preventDefault()
  event.stopPropagation()
}

function revealFocusedCategory(event: FocusEvent) {
  const tab = event.target as HTMLElement
  const el = viewport.value
  if (!el || !tab.matches('.blog-cat-tab')) return
  const bounds = el.getBoundingClientRect()
  const item = tab.getBoundingClientRect()
  if (item.left < bounds.left) el.scrollLeft -= bounds.left - item.left
  if (item.right > bounds.right) el.scrollLeft += item.right - bounds.right
}

onMounted(() => {
  void fetch('/api/categories').then((response) => response.json()).then((envelope) => {
    const items = Array.isArray(envelope.data) ? envelope.data : []
    categories.value = [{ slug: '', label: '全部' }, ...items.map((item: { slug: string; name: string }) => ({ slug: item.slug, label: item.name }))]
    requestAnimationFrame(updateEdges)
  }).catch(() => {})
  const el = viewport.value
  if (!el) return
  const selected = el.querySelector<HTMLElement>('[aria-current="page"]')
  if (selected) el.scrollLeft = selected.offsetLeft - (el.firstElementChild as HTMLElement).offsetLeft
  resizeObserver = new ResizeObserver(updateEdges)
  resizeObserver.observe(el)
  updateEdges()
})

onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<style scoped>
.blog-category-scroller {
  display: flex;
  align-items: center;
  gap: 16px;
  width: min(100%, 664px);
  margin-inline: auto;
}

.blog-category-tabs {
  /* Four full 112px labels, four 12px gaps and half of the fifth label. */
  display: flex;
  flex: 1;
  flex-wrap: nowrap;
  justify-content: flex-start;
  gap: 12px;
  min-width: 0;
  margin: 0;
  padding: 6px 0 10px;
  overflow-x: auto;
  scrollbar-width: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}
.blog-category-tabs::-webkit-scrollbar { display: none; }
.blog-category-tabs.is-dragging,
.blog-category-tabs.is-dragging .blog-cat-tab { cursor: grabbing; }

.blog-cat-tab {
  flex: 0 0 calc((100% - 48px) / 4.5);
  padding: 10px 0;
  border: 1px solid #fff;
  border-radius: 0;
  background: #111;
  color: #fff;
  box-shadow: 3px 3px 0 #656565;
  text-align: center;
  white-space: nowrap;
  transition: background .16s ease, color .16s ease, box-shadow .16s ease;
}
.blog-cat-tab:hover { transform: none; background: #282828; color: #fff; box-shadow: 3px 3px 0 #999; }
.blog-cat-tab.active { border-color: #fff; background: #fff; color: #111; }
.blog-cat-tab:active { box-shadow: 1px 1px 0 #656565; }

.category-arrow {
  display: grid;
  flex: 0 0 40px;
  place-items: center;
  height: 40px;
  padding: 0;
  border: 1px solid #fff;
  background: #111;
  color: #fff;
  box-shadow: 3px 3px 0 #656565;
  transition: background .16s ease, color .16s ease;
}
.category-arrow svg { width: 23px; height: 23px; stroke: currentColor; stroke-width: 1.8; stroke-linecap: square; stroke-linejoin: miter; }
.category-arrow:hover:not(:disabled) { background: #fff; color: #111; }
.category-arrow:active:not(:disabled) { transform: translate(1px, 1px); box-shadow: 1px 1px 0 #656565; }
.category-arrow:disabled { opacity: .3; cursor: default; box-shadow: none; }
.category-arrow:focus-visible,
.blog-cat-tab:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }

@media (max-width: 767px) {
  .blog-category-scroller { gap: 10px; }
  .category-arrow { flex-basis: 32px; height: 36px; }
  .blog-category-tabs { gap: 8px; }
  .blog-cat-tab { flex-basis: calc((100% - 16px) / 2.5); font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .blog-cat-tab, .category-arrow { transition: none; }
}
</style>
