<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ClockArtwork from './ClockArtwork.vue'
import MechanicalFrame from './MechanicalFrame.vue'
import { createFracture, INTRO_DURATION } from './introScene'
import { rasterizeScene } from './rasterizeScene'

const emit = defineEmits<{ complete: [] }>()
const running = ref(false)
const shattered = ref(false)
const scene = ref<SVGSVGElement>()
const fragments = ref<HTMLDivElement>()
const skipButton = ref<HTMLButtonElement>()
// Freeze geometry for the short intro; resizing exits rather than rebuilding every shard.
const viewport = { width: window.innerWidth, height: window.innerHeight }
const fracture = createFracture(viewport.width, viewport.height)
const viewBox = `0 0 ${viewport.width} ${viewport.height}`
const clockSize = Math.min(viewport.width * .76, viewport.height * .59, 460)
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
const sceneClass = computed(() => ({ 'is-running': running.value, 'is-shattered': shattered.value }))
const timers: ReturnType<typeof setTimeout>[] = []
let frame = 0
let finished = false
let previousOverflow = ''
let scrollLocked = false
let prepared = false
let releaseRequested = false

function finish(): void {
  if (finished) return
  finished = true
  timers.forEach(clearTimeout)
  emit('complete')
}
function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') { event.preventDefault(); finish() }
}
function onMotionChange(): void { if (motionPreference.matches) finish() }

async function prepareFragments(): Promise<void> {
  if (!scene.value || finished) return
  try {
    const bitmap = await rasterizeScene(scene.value, viewport.width, viewport.height)
    if (finished || !fragments.value) return
    const scaleX = bitmap.width / viewport.width
    const scaleY = bitmap.height / viewport.height
    const nodes = document.createDocumentFragment()
    for (const shard of fracture.shards) {
      const { left, top, width, height } = shard.bounds
      const tile = document.createElement('canvas')
      tile.className = 'intro-fragment'
      tile.width = Math.ceil(width * scaleX)
      tile.height = Math.ceil(height * scaleY)
      Object.assign(tile.style, { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` })
      for (const [key, value] of Object.entries(shard.style)) {
        if (key.startsWith('--')) tile.style.setProperty(key, value)
        else tile.style.transformOrigin = value
      }
      const context = tile.getContext('2d')
      if (!context) continue
      context.scale(scaleX, scaleY)
      context.beginPath()
      shard.vertices.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x - left, point.y - top)
        else context.lineTo(point.x - left, point.y - top)
      })
      context.closePath()
      context.clip()
      context.drawImage(bitmap, left * scaleX, top * scaleY, width * scaleX, height * scaleY, 0, 0, width, height)
      context.strokeStyle = '#f4f4f499'
      context.lineWidth = .9
      context.stroke()
      tile.style.setProperty('--flight-delay', `${parseFloat(shard.style['--flight-delay']) - 3900}ms`)
      nodes.append(tile)
    }
    fragments.value.append(nodes)
    prepared = true
    if (releaseRequested) shattered.value = true
  } catch {
    prepared = false
  }
}

onMounted(() => {
  previousOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  scrollLocked = true
  skipButton.value?.focus({ preventScroll: true })
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', finish, { once: true })
  motionPreference.addEventListener('change', onMotionChange)
  frame = requestAnimationFrame(() => {
    running.value = true
    if (!motionPreference.matches) {
      timers.push(setTimeout(() => { void prepareFragments() }, 3350))
      timers.push(setTimeout(() => { releaseRequested = true; if (prepared) shattered.value = true }, 3900))
    }
    timers.push(setTimeout(finish, motionPreference.matches ? 600 : INTRO_DURATION))
  })
})
onBeforeUnmount(() => {
  finished = true
  timers.forEach(clearTimeout)
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', finish)
  motionPreference.removeEventListener('change', onMotionChange)
  fragments.value?.replaceChildren()
  if (scrollLocked) document.documentElement.style.overflow = previousOverflow
})
</script>

<template>
  <Teleport to="body">
    <div class="home-intro" :class="sceneClass" role="dialog" aria-modal="true" aria-label="亿轨星途入场动画" aria-describedby="intro-description">
      <p id="intro-description" class="intro-sr-only">钟表齿轮转动，裂纹逐步延伸，随后镜面碎片向前飞散。动画时长约六秒，可按 Escape 或点击跳过。</p>
      <svg ref="scene" class="intro-mirror" :viewBox="viewBox" aria-hidden="true">
        <rect :width="viewport.width" :height="viewport.height" fill="#080808" />
        <MechanicalFrame :width="viewport.width" :height="viewport.height" :clock-size="clockSize" :running="running" />
        <g stroke="#f4f4f4" stroke-width="0.6" opacity="0.22" fill="none"><path :d="`M24 50V24H50M${viewport.width - 50} 24h26v26M24 ${viewport.height - 50}v26h26M${viewport.width - 50} ${viewport.height - 24}h26v-26`" /><path :d="`M${viewport.width / 2 - 12} 34h24M${viewport.width / 2} 28v12M${viewport.width / 2 - 12} ${viewport.height - 34}h24M${viewport.width / 2} ${viewport.height - 40}v12`" /></g>
        <ClockArtwork :running="running" :x="(viewport.width - clockSize) / 2" :y="(viewport.height - clockSize) / 2" :width="clockSize" :height="clockSize" />
        <g class="intro-cracks" fill="none" stroke="#f4f4f4" stroke-linecap="round" stroke-linejoin="round"><polyline v-for="(ray, index) in fracture.rays" :key="index" :points="ray" pathLength="1" :style="{ '--crack-delay': `${1800 + (index % 4) * 45}ms` }" :stroke-width="index % 3 === 0 ? 1.1 : .6" :opacity="index % 3 === 0 ? .8 : .46" /><polyline v-for="(branch, index) in fracture.branches" :key="`branch-${index}`" :points="branch" pathLength="1" :style="{ '--crack-delay': `${2130 + index * 170}ms` }" stroke-width=".5" opacity=".36" /></g>
      </svg>
      <div ref="fragments" class="intro-fragments" aria-hidden="true"></div>
      <button ref="skipButton" class="intro-skip" type="button" aria-label="跳过动画" @click="finish"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m4 4 7 5-7 5V4ZM14 4v10" stroke="currentColor" stroke-width="1" stroke-linejoin="round" /></svg></button>
    </div>
  </Teleport>
</template>

<style scoped>
.home-intro { position: fixed; inset: 0; z-index: 20000; overflow: hidden; isolation: isolate; color: #f4f4f4; overscroll-behavior: contain; contain: layout style; }
.intro-mirror, .intro-fragments { position: absolute; inset: 0; width: 100%; height: 100%; }
.intro-mirror { background: #080808; }
.is-shattered .intro-mirror { visibility: hidden; }
.intro-fragments { perspective: 1100px; perspective-origin: 51% 48%; pointer-events: none; }
.intro-fragments :deep(.intro-fragment) { opacity: 0; backface-visibility: visible; }
.is-shattered .intro-fragments :deep(.intro-fragment) { will-change: transform, opacity; animation: intro-fragment-flight 1580ms linear var(--flight-delay) forwards; }
.intro-cracks { opacity: 0; }.intro-cracks polyline { stroke-dasharray: 1; stroke-dashoffset: 1; }
.is-running .intro-cracks { animation: intro-crack-reveal 180ms linear 1800ms forwards; }
.is-running .intro-cracks polyline { animation: intro-crack-draw 1800ms linear var(--crack-delay) forwards; }
.intro-skip { position: absolute; right: max(40px,env(safe-area-inset-right)); bottom: max(29px,env(safe-area-inset-bottom)); display: grid; place-items: center; min-width: 48px; min-height: 48px; padding: 8px 12px; border: 1px solid transparent; background: #080808; color: #cecece; cursor: pointer; transition: color 160ms ease,border-color 160ms ease; }
.intro-skip:focus-visible { outline: 1px solid #969696; outline-offset: 3px; }
.intro-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes intro-crack-reveal { to { opacity: 1; } }@keyframes intro-crack-draw { to { stroke-dashoffset: 0; } }
@keyframes intro-fragment-flight { 0% { opacity: 1; transform: translate3d(0,0,0) rotateX(0) rotateY(0) rotateZ(0); } 12% { opacity: 1; } 68% { opacity: .94; } 100% { opacity: 0; transform: translate3d(var(--flight-x),var(--flight-y),var(--flight-z)) rotateX(var(--flight-rx)) rotateY(var(--flight-ry)) rotateZ(var(--flight-rz)); } }
@media(hover:hover) and (pointer:fine) { .intro-skip:hover { color: #fff; border-color: #555; } }
@media(max-width:600px) { .intro-skip { right: 22px; bottom: max(25px,env(safe-area-inset-bottom)); } }
@media(prefers-reduced-motion:reduce) { .is-running .intro-mirror { animation: intro-reduced-fade 600ms linear forwards; }.is-running .intro-cracks { animation: none; }.intro-skip { transition: none; } }
@keyframes intro-reduced-fade { 0%,40% { opacity: 1; } 100% { opacity: 0; } }
</style>
