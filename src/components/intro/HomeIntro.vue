<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ClockArtwork from './ClockArtwork.vue'
import MechanicalFrame from './MechanicalFrame.vue'
import { createFracture, INTRO_DURATION } from './introScene'

const emit = defineEmits<{ complete: [] }>()
const running = ref(false)
const skipButton = ref<HTMLButtonElement>()
const viewport = ref({ width: window.innerWidth, height: window.innerHeight })
const fracture = computed(() => createFracture(viewport.value.width, viewport.value.height))
const viewBox = computed(() => `0 0 ${viewport.value.width} ${viewport.value.height}`)
const clockSize = computed(() => Math.min(viewport.value.width * 0.76, viewport.value.height * 0.59, 460))
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
let timer: ReturnType<typeof setTimeout> | undefined
let frame = 0
let finished = false
let previousOverflow = ''
let scrollLocked = false

function finish() {
  if (finished) return
  finished = true
  emit('complete')
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    finish()
  }
}

function resize() {
  viewport.value = { width: window.innerWidth, height: window.innerHeight }
}

function onMotionChange() {
  if (motionPreference.matches) finish()
}

onMounted(() => {
  previousOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  scrollLocked = true
  skipButton.value?.focus({ preventScroll: true })
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', resize)
  motionPreference.addEventListener('change', onMotionChange)
  frame = window.requestAnimationFrame(() => {
    running.value = true
    timer = setTimeout(finish, motionPreference.matches ? 600 : INTRO_DURATION)
  })
})

onBeforeUnmount(() => {
  window.clearTimeout(timer)
  window.cancelAnimationFrame(frame)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', resize)
  motionPreference.removeEventListener('change', onMotionChange)
  if (scrollLocked) document.documentElement.style.overflow = previousOverflow
})
</script>

<template>
  <Teleport to="body">
    <div
      class="home-intro"
      :class="{ 'is-running': running }"
      role="dialog"
      aria-modal="true"
      aria-label="亿轨星途入场动画"
      aria-describedby="intro-description"
    >
      <p id="intro-description" class="intro-sr-only">钟表齿轮转动，裂纹逐步延伸，随后镜面碎片向前飞散。动画时长约六秒，可按 Escape 或点击跳过。</p>

      <!-- One SVG scene is reused by every shard: the clock and its exact
           engraving break together, rather than flying unrelated polygons. -->
      <svg class="intro-definitions" width="0" height="0" aria-hidden="true">
        <defs>
          <g id="intro-mirror-scene">
            <rect :width="viewport.width" :height="viewport.height" fill="#080808" />
            <MechanicalFrame
              :width="viewport.width"
              :height="viewport.height"
              :clock-size="clockSize"
              :running="running"
            />
            <g stroke="#f4f4f4" stroke-width="0.6" opacity="0.22" fill="none">
              <path :d="`M24 50V24H50M${viewport.width - 50} 24h26v26M24 ${viewport.height - 50}v26h26M${viewport.width - 50} ${viewport.height - 24}h26v-26`" />
              <path :d="`M${viewport.width / 2 - 12} 34h24M${viewport.width / 2} 28v12M${viewport.width / 2 - 12} ${viewport.height - 34}h24M${viewport.width / 2} ${viewport.height - 40}v12`" />
            </g>
            <ClockArtwork
              :running="running"
              :x="(viewport.width - clockSize) / 2"
              :y="(viewport.height - clockSize) / 2"
              :width="clockSize"
              :height="clockSize"
            />
          </g>
          <clipPath v-for="shard in fracture.shards" :id="shard.id" :key="shard.id" clipPathUnits="userSpaceOnUse">
            <polygon :points="shard.points" />
          </clipPath>
        </defs>
      </svg>

      <svg class="intro-mirror" :viewBox="viewBox" aria-hidden="true">
        <use href="#intro-mirror-scene" />
        <g class="intro-cracks" fill="none" stroke="#f4f4f4" stroke-linecap="round" stroke-linejoin="round">
          <polyline v-for="(ray, index) in fracture.rays" :key="index" :points="ray" pathLength="1" :style="{ '--crack-delay': `${1800 + (index % 4) * 45}ms` }" :stroke-width="index % 3 === 0 ? 1.1 : 0.6" :opacity="index % 3 === 0 ? 0.8 : 0.46" />
          <polyline v-for="(branch, index) in fracture.branches" :key="`branch-${index}`" :points="branch" pathLength="1" :style="{ '--crack-delay': `${2130 + index * 170}ms` }" stroke-width="0.5" opacity="0.36" />
        </g>
      </svg>

      <div class="intro-fragments" aria-hidden="true">
        <svg
          v-for="shard in fracture.shards"
          :key="shard.id"
          class="intro-fragment"
          :viewBox="viewBox"
          :style="shard.style"
        >
          <g :clip-path="`url(#${shard.id})`">
            <use href="#intro-mirror-scene" />
            <polygon :points="shard.points" fill="none" stroke="#f4f4f4" stroke-opacity="0.64" stroke-width="0.9" />
          </g>
        </svg>
      </div>

      <button ref="skipButton" class="intro-skip" type="button" aria-label="跳过动画" @click="finish">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m4 4 7 5-7 5V4ZM14 4v10" stroke="currentColor" stroke-width="1" stroke-linejoin="round" /></svg>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.home-intro {
  --intro-ink: #080808;
  --intro-paper: #f4f4f4;
  --intro-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  position: fixed;
  inset: 0;
  z-index: 20000;
  overflow: hidden;
  isolation: isolate;
  color: var(--intro-paper);
  overscroll-behavior: contain;
}
.intro-definitions { position: absolute; pointer-events: none; }
.intro-mirror, .intro-fragments, .intro-fragment { position: absolute; inset: 0; width: 100%; height: 100%; }
.intro-mirror { background: var(--intro-ink); }
.intro-fragments { perspective: 1100px; perspective-origin: 51% 48%; pointer-events: none; }
.intro-fragment { overflow: visible; opacity: 0; backface-visibility: visible; }
.intro-cracks { opacity: 0; }
.intro-skip {
  position: absolute;
  right: max(40px, env(safe-area-inset-right));
  bottom: max(29px, env(safe-area-inset-bottom));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  min-height: 48px;
  padding: 8px 12px;
  border: 1px solid transparent;
  background: var(--intro-ink);
  color: #cecece;
  cursor: pointer;
  transition: color 160ms ease, border-color 160ms ease;
}
.intro-skip:focus-visible { outline: 1px solid #969696; outline-offset: 3px; }
.intro-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.intro-cracks polyline { stroke-dasharray: 1; stroke-dashoffset: 1; }
.is-running .intro-mirror { animation: intro-mirror-release 5600ms steps(1, end) forwards; }
.is-running .intro-cracks { animation: intro-crack-reveal 180ms linear 1800ms forwards; }
.is-running .intro-cracks polyline { animation: intro-crack-draw 1800ms linear var(--crack-delay) forwards; }
.is-running .intro-fragment { animation: intro-fragment-flight 1580ms linear var(--flight-delay) forwards; }
@keyframes intro-mirror-release { 0%, 69.63% { opacity: 1; } 69.64%, 100% { opacity: 0; } }
@keyframes intro-crack-reveal { to { opacity: 1; } }
@keyframes intro-crack-draw { to { stroke-dashoffset: 0; } }
@keyframes intro-fragment-flight {
  0% { opacity: 1; transform: translate3d(0, 0, 0) rotateX(0) rotateY(0) rotateZ(0); }
  12% { opacity: 1; }
  68% { opacity: 0.94; }
  100% {
    opacity: 0;
    transform: translate3d(var(--flight-x), var(--flight-y), var(--flight-z)) rotateX(var(--flight-rx)) rotateY(var(--flight-ry)) rotateZ(var(--flight-rz));
  }
}
@media (hover: hover) and (pointer: fine) { .intro-skip:hover { color: #fff; border-color: #555; } }
@media (max-width: 600px) {
  .intro-skip { right: 22px; bottom: max(25px, env(safe-area-inset-bottom)); }
}
@media (prefers-reduced-motion: reduce) {
  .is-running .intro-mirror { animation: intro-reduced-fade 600ms linear forwards; }
  .is-running .intro-fragment, .is-running .intro-cracks { animation: none; }
  .intro-skip { transition: none; }
}
@keyframes intro-reduced-fade { 0%, 40% { opacity: 1; } 100% { opacity: 0; } }
</style>
