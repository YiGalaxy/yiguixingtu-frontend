<script setup lang="ts">
defineProps<{ running: boolean }>()
</script>

<template>
  <svg
    viewBox="-250 -250 500 500"
    fill="none"
    stroke="currentColor"
    stroke-width="0.8"
    :class="['clock-art', { 'clock-art--running': running }]"
    aria-hidden="true"
  >
    <g class="clock-orbit">
      <circle r="244" stroke-opacity="0.16" stroke-dasharray="1 8" />
      <path d="M-244 0a244 244 0 0 1 244-244M244 0a244 244 0 0 1-244 244" stroke-opacity="0.65" />
      <path d="M-249 0h10M249 0h-10M0-249v10M0 249v-10" />
      <circle cy="-244" r="2.5" fill="currentColor" stroke="none" />
      <circle cy="244" r="2.5" fill="currentColor" stroke="none" />
    </g>

    <g class="clock-face">
      <circle r="231" stroke-width="1.3" />
      <circle r="227" stroke-opacity="0.35" />
      <circle r="211" stroke-opacity="0.7" />
      <circle r="207" stroke-opacity="0.25" />
      <g v-for="tick in 120" :key="`outer-${tick}`" :transform="`rotate(${tick * 3})`">
        <path d="M0-227v4" stroke-opacity="0.4" stroke-width="0.6" />
      </g>
      <g v-for="tick in 60" :key="tick" :transform="`rotate(${tick * 6})`">
        <path :d="tick % 5 === 0 ? 'M0-224v20' : 'M0-220v8'" :stroke-width="tick % 5 === 0 ? 1.8 : 0.8" :stroke-opacity="tick % 5 === 0 ? 1 : 0.65" />
        <circle v-if="tick % 5 === 0" cy="-198" r="1.3" fill="currentColor" stroke="none" />
      </g>
      <g v-for="marker in 12" :key="`hour-${marker}`" :transform="`rotate(${marker * 30})`">
        <path d="M0-193l3 12-3 13-3-13Z" stroke-width="0.85" />
        <path d="M0-188v14" stroke-width="0.5" stroke-opacity="0.55" />
      </g>
      <circle r="153" stroke-opacity="0.4" stroke-width="0.6" />
      <circle r="149" stroke-opacity="0.18" stroke-dasharray="1 4" />

      <!-- Open, engraved movement: the gears remain line art, without fills. -->
      <g transform="translate(0 79)">
        <circle r="41" stroke-opacity="0.4" />
        <circle r="37" stroke-opacity="0.5" />
        <g class="clock-gear clock-gear--large">
          <path v-for="tooth in 24" :key="tooth" d="M-2-34h4v5h-4z" :transform="`rotate(${tooth * 15})`" stroke-opacity="0.8" />
          <circle r="26" stroke-opacity="0.65" />
          <circle r="20" stroke-opacity="0.3" />
          <path v-for="spoke in 6" :key="`spoke-${spoke}`" d="M-2-7l-2-12a20 20 0 0 1 8 0L2-7Z" :transform="`rotate(${spoke * 60})`" stroke-opacity="0.65" />
          <circle r="7" /><circle r="2" fill="currentColor" />
        </g>
      </g>
      <g transform="translate(51 57)">
        <g class="clock-gear clock-gear--small">
          <path v-for="tooth in 16" :key="tooth" d="M-1.6-22h3.2v4h-3.2z" :transform="`rotate(${tooth * 22.5})`" stroke-opacity="0.55" />
          <circle r="17" stroke-opacity="0.5" /><circle r="5" />
          <path d="M0-17v12M17 0H5M0 17V5M-17 0h12" stroke-opacity="0.65" />
        </g>
      </g>
      <g transform="translate(-53 57)">
        <circle r="23" stroke-opacity="0.4" /><circle r="18" stroke-opacity="0.6" />
        <path d="M0-18v36M-18 0h36M-12.7-12.7l25.4 25.4M12.7-12.7l-25.4 25.4" stroke-opacity="0.2" />
        <circle r="7" stroke-opacity="0.6" />
      </g>

      <g transform="translate(0 -79)">
        <circle r="30" stroke-opacity="0.55" />
        <path v-for="tick in 30" :key="tick" :d="tick % 5 === 0 ? 'M0-29v5' : 'M0-29v2'" :transform="`rotate(${tick * 12})`" stroke-opacity="0.6" />
        <g class="clock-subhand"><path d="M0 5v-26" /><circle r="2" fill="currentColor" /></g>
      </g>

      <g class="clock-hour">
        <path d="M0 22L-4 9-6-67 0-122 6-67 4 9Z" fill="#080808" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M0-20v-85" stroke-width="0.6" />
      </g>
      <g class="clock-minute">
        <path d="M0 28L-3.5 9-4-109 0-174 4-109 3.5 9Z" fill="#080808" stroke-width="1.2" stroke-linejoin="round" />
        <path d="M0-24v-131" stroke-width="0.5" />
      </g>
      <g class="clock-second">
        <path d="M0 45V-192" stroke-width="0.85" />
        <circle cy="32" r="5" fill="#080808" stroke-width="1.1" />
        <path d="M0-193l-2 8h4Z" fill="currentColor" stroke="none" />
      </g>
      <circle r="8" fill="#080808" stroke-width="1.2" />
      <circle r="3" fill="currentColor" stroke="none" />
    </g>
  </svg>
</template>

<style scoped>
.clock-art { color: #f4f4f4; overflow: visible; }
.clock-face { transform: rotate(-18deg); }
.clock-hour { transform: rotate(38deg); }
.clock-minute { transform: rotate(-48deg); }
.clock-second { transform: rotate(105deg); }
.clock-subhand { transform: rotate(20deg); }
.clock-art--running .clock-face { animation: clock-face-turn 3300ms cubic-bezier(0.77, 0, 0.175, 1) forwards; }
.clock-art--running .clock-orbit { animation: clock-orbit-turn 3300ms linear forwards; }
.clock-art--running .clock-hour { animation: clock-hour-turn 3300ms linear forwards; }
.clock-art--running .clock-minute { animation: clock-minute-turn 3300ms linear forwards; }
.clock-art--running .clock-second { animation: clock-second-turn 3300ms linear forwards; }
.clock-art--running .clock-subhand { animation: clock-subhand-turn 3300ms linear forwards; }
.clock-art--running .clock-gear--large { animation: clock-gear-turn 3300ms linear forwards; }
.clock-art--running .clock-gear--small { animation: clock-gear-turn 3300ms linear reverse forwards; }
@keyframes clock-face-turn { to { transform: rotate(30deg); } }
@keyframes clock-orbit-turn { to { transform: rotate(-135deg); } }
@keyframes clock-hour-turn { to { transform: rotate(96deg); } }
@keyframes clock-minute-turn { to { transform: rotate(242deg); } }
@keyframes clock-second-turn { to { transform: rotate(825deg); } }
@keyframes clock-subhand-turn { to { transform: rotate(380deg); } }
@keyframes clock-gear-turn { to { transform: rotate(150deg); } }
@media (prefers-reduced-motion: reduce) {
  .clock-art--running g { animation: none !important; }
}
</style>
