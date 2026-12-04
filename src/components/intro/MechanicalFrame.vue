<script setup lang="ts">
import { computed } from 'vue'
import GearWheel from './GearWheel.vue'
import { attachGear, bridgePath, pitchRadius, type Gear } from './mechanicalGeometry'

const props = defineProps<{ width: number; height: number; clockSize: number; running: boolean }>()

const mechanism = computed(() => {
  const { width: w, height: h } = props
  const compact = w < 700
  const scale = compact ? Math.min(w / 680, h / 900) : Math.min(w / 1280, h / 720, 1.35)
  const module = 3.8 * scale
  const wheels: Gear[] = []
  const bridges: { id: string; path: string; slot: string }[] = []
  const driver = (id: string, x: number, y: number, teeth: number, turn: number, opacity: number): Gear => {
    const gear = { id, x, y, teeth, module, phase: 0, turn, opacity, spokes: 6 }
    wheels.push(gear)
    return gear
  }
  const attach = (parent: Gear, id: string, teeth: number, angle: number, opacity?: number) => {
    const gear = attachGear(parent, id, teeth, angle, opacity)
    wheels.push(gear)
    bridges.push({ id, path: bridgePath(parent, gear, 12 * scale), slot: bridgePath(parent, gear, 5 * scale) })
    return gear
  }

  // Four gear trains frame the scene. The shared module makes their pitch
  // circles tangent; each pinion inherits the inverse speed of its driver.
  const left = driver('left-barrel', -42 * scale, compact ? h * 0.23 : h * 0.42, 84, 32, 0.46)
  const leftPinion = attach(left, 'left-pinion', 36, -37, 0.56)
  attach(leftPinion, 'left-escape', 22, 38, 0.38)
  const leftLower = attach(left, 'left-transfer', 50, 65, 0.36)
  attach(leftLower, 'left-idler', 24, 8, 0.4)

  const right = driver('right-barrel', w + 30 * scale, compact ? h * 0.29 : h * 0.4, 92, -27, 0.38)
  const rightPinion = attach(right, 'right-pinion', 32, 216, 0.5)
  attach(rightPinion, 'right-escape', 20, 144, 0.4)
  const rightLower = attach(right, 'right-transfer', 54, 118, 0.3)
  attach(rightLower, 'right-idler', 26, 176, 0.38)

  const lowerLeft = driver('lower-left-barrel', w * 0.12, h + 62 * scale, 96, -22, 0.36)
  const lowerLeftPinion = attach(lowerLeft, 'lower-left-pinion', 34, -42, 0.42)
  attach(lowerLeftPinion, 'lower-left-idler', 22, 30, 0.28)

  const lowerRight = driver('lower-right-barrel', w * 0.86, h + 45 * scale, 80, 31, 0.44)
  const lowerRightPinion = attach(lowerRight, 'lower-right-pinion', 40, -142, 0.48)
  if (!compact) attach(lowerRightPinion, 'lower-right-idler', 24, -100, 0.3)

  const upper = driver('upper-crown', w * (compact ? 0.88 : 0.62), -82 * scale, 100, 19, 0.23)
  attach(upper, 'upper-crown-pinion', 28, compact ? 215 : 145, 0.35)
  if (!compact) attach(upper, 'upper-crown-idler', 38, 33, 0.28)

  return { wheels, bridges, scale }
})

const framePath = computed(() => {
  const w = props.width
  const h = props.height
  return `M24 113V40L40 24H${w - 40}L${w - 24} 40V${h - 40}L${w - 40} ${h - 24}H40L24 ${h - 40}V113 M32 125V47L47 32H${w - 47}L${w - 32} 47V${h - 47}L${w - 47} ${h - 32}H47L32 ${h - 47}V125`
})
const haloRadius = computed(() => props.clockSize * 0.59)
const bolts = computed(() => [
  [42, 108], [props.width - 42, 108],
  [42, props.height - 44], [props.width - 42, props.height - 100],
])
</script>

<template>
  <g class="mechanical-frame" fill="none" stroke="#f4f4f4" stroke-linecap="round" aria-hidden="true">
    <path :d="framePath" stroke-width="0.65" stroke-opacity="0.2" />
    <g stroke-opacity="0.16" stroke-width="0.6">
      <path v-for="bridge in mechanism.bridges" :key="bridge.id" :d="bridge.path" />
      <path v-for="bridge in mechanism.bridges" :key="`slot-${bridge.id}`" :d="bridge.slot" />
      <g v-for="gear in mechanism.wheels" :key="`bearing-${gear.id}`" :transform="`translate(${gear.x} ${gear.y})`">
        <circle :r="pitchRadius(gear) + gear.module * 3.5" stroke-dasharray="12 5 1 5" />
        <path :d="`M${-gear.module * 5} 0h${gear.module * 10}M0 ${-gear.module * 5}v${gear.module * 10}`" />
      </g>
    </g>
    <GearWheel v-for="gear in mechanism.wheels" :key="gear.id" :gear="gear" :running="running" />

    <!-- The central recess keeps the fine clock engraving readable. -->
    <g :transform="`translate(${width / 2} ${height / 2})`">
      <circle :r="clockSize * 0.535" fill="#080808" stroke="none" />
      <circle :r="haloRadius" stroke-width="0.6" stroke-opacity="0.14" />
      <circle :r="haloRadius + 6" stroke-width="0.5" stroke-opacity="0.1" stroke-dasharray="2 9" />
      <path :d="`M${-haloRadius - 17} 0h24M${haloRadius - 7} 0h24M0 ${-haloRadius - 17}v24M0 ${haloRadius - 7}v24`" stroke-width="0.65" stroke-opacity="0.3" />
      <g v-for="mount in 4" :key="mount" :transform="`rotate(${mount * 90 + 45})`" stroke-opacity="0.2" stroke-width="0.6">
        <path :d="`M-8 ${-haloRadius - 6}l3-12h10l3 12z`" fill="#080808" />
        <circle :cy="-haloRadius - 12" r="2" />
      </g>
    </g>

    <!-- Stationary guide rails, fasteners, and reciprocating piston sleeves. -->
    <g stroke-width="0.7" stroke-opacity="0.28">
      <g v-for="(bolt, index) in bolts" :key="index" :transform="`translate(${bolt[0]} ${bolt[1]})`">
        <circle r="5" /><circle r="2.5" /><path d="M-2 0h4" />
      </g>
      <g :transform="`translate(39 ${height * 0.62})`">
        <path d="M-9-24h18v48H-9zM-5-27v-8H5v8M-5 27v25H5V27M-12-19h24M-12 19h24" fill="#080808" />
        <g class="mechanical-piston" :class="{ 'mechanical-piston--running': running }">
          <path d="M-3-15V-68H3v53M-5-64H5M-5-60H5M-5-56H5" />
          <circle cy="-73" r="5" fill="#080808" /><circle cy="-73" r="2" />
        </g>
      </g>
      <g :transform="`translate(${width - 39} ${height * 0.66}) rotate(180)`">
        <path d="M-9-24h18v48H-9zM-5-27v-8H5v8M-5 27v25H5V27M-12-19h24M-12 19h24" fill="#080808" />
        <g class="mechanical-piston mechanical-piston--opposed" :class="{ 'mechanical-piston--running': running }">
          <path d="M-3-15V-68H3v53M-5-64H5M-5-60H5M-5-56H5" />
          <circle cy="-73" r="5" fill="#080808" /><circle cy="-73" r="2" />
        </g>
      </g>
      <path :d="`M24 ${height * 0.62 + 63}h30v45H24M${width - 24} ${height * 0.66 + 40}h-30v56h30`" stroke-opacity="0.6" />
    </g>

    <g stroke-width="0.55" stroke-opacity="0.2">
      <g v-for="tick in 15" :key="tick">
        <path :d="`M${width * 0.39 + tick * 5} 24v${tick % 5 === 0 ? 9 : 4}`" />
        <path :d="`M${width * 0.52 + tick * 5} ${height - 24}v${tick % 5 === 0 ? -9 : -4}`" />
      </g>
    </g>
  </g>
</template>

<style scoped>
.mechanical-piston--running { animation: intro-piston-stroke 660ms cubic-bezier(0.77, 0, 0.175, 1) 5; }
.mechanical-piston--opposed { animation-direction: reverse; }
@keyframes intro-piston-stroke { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(13px); } }
@media (prefers-reduced-motion: reduce) { .mechanical-piston--running { animation: none; } }
</style>
