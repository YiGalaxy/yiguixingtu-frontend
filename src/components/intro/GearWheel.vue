<script setup lang="ts">
import { computed } from 'vue'
import { gearOutline, pitchRadius, type Gear } from './mechanicalGeometry'

const props = defineProps<{ gear: Gear; running: boolean }>()
const radius = computed(() => pitchRadius(props.gear))
const outline = computed(() => gearOutline(props.gear.teeth, props.gear.module))
const spokePath = computed(() => {
  const r = radius.value
  return `M${-r * 0.035},${-r * 0.22}L${-r * 0.07},${-r * 0.71}L${r * 0.07},${-r * 0.71}L${r * 0.035},${-r * 0.22}Z`
})
</script>

<template>
  <g :transform="`translate(${gear.x} ${gear.y})`" :opacity="gear.opacity" :data-gear="gear.id">
    <!-- The bearing and bridge stay fixed while the machined wheel rotates. -->
    <circle :r="radius * 0.21 + 7" stroke-opacity="0.24" stroke-width="0.6" />
    <g :transform="`rotate(${gear.phase})`">
      <g
        class="gear-wheel"
        :class="{ 'gear-wheel--running': running }"
        :style="{ '--gear-turn': `${gear.turn}deg` }"
      >
        <path :d="outline" fill="#080808" stroke-width="0.85" stroke-linejoin="round" />
        <circle :r="radius - gear.module * 1.75" stroke-width="0.6" stroke-opacity="0.6" />
        <circle :r="radius * 0.75" stroke-width="0.8" stroke-opacity="0.8" />
        <circle :r="radius * 0.71" stroke-width="0.5" stroke-opacity="0.35" />
        <circle :r="radius" stroke-width="0.5" stroke-dasharray="1 5" stroke-opacity="0.15" />
        <g v-for="spoke in gear.spokes" :key="spoke" :transform="`rotate(${spoke * 360 / gear.spokes})`">
          <path :d="spokePath" fill="#080808" stroke-width="0.7" stroke-opacity="0.75" />
          <circle :cy="-radius * 0.83" :r="Math.max(1.1, gear.module * 0.55)" stroke-width="0.65" stroke-opacity="0.8" />
          <path :d="`M${-gear.module * 0.35},${-radius * 0.83}h${gear.module * 0.7}`" stroke-width="0.6" stroke-opacity="0.6" />
        </g>
        <circle :r="radius * 0.23" fill="#080808" stroke-width="0.8" />
        <circle :r="radius * 0.17" stroke-opacity="0.5" stroke-width="0.65" />
        <circle :r="radius * 0.075" stroke-width="0.8" />
        <path :d="`M${-radius * 0.06},0h${radius * 0.12}M0,${-radius * 0.06}v${radius * 0.12}`" stroke-width="0.65" />
      </g>
    </g>
    <circle :r="gear.module * 0.65" fill="#080808" stroke-width="0.6" />
  </g>
</template>

<style scoped>
.gear-wheel--running { animation: intro-meshed-gear-turn 3300ms linear forwards; }
@keyframes intro-meshed-gear-turn { to { transform: rotate(var(--gear-turn)); } }
@media (prefers-reduced-motion: reduce) { .gear-wheel--running { animation: none; } }
</style>
