<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getSite } from '@/services/api/publicApi'
import { socialPlatforms, socialUrl } from '@/features/site/socialLinks'

const site = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
const links = computed(() => socialPlatforms.map((item, index) => {
  const configured = site.data.value?.socialLinks?.find((link) => link.platform === item.platform && link.enabled)
  return { ...item, label: configured?.label || item.label, href: configured ? socialUrl(configured.url) : undefined, order: configured?.sortOrder ?? index + 1 }
}).sort((a, b) => a.order - b.order))
</script>

<template>
  <div aria-label="社交媒体">
    <a v-for="link in links" :key="link.platform" :href="link.href" :aria-label="link.label" :title="link.href ? link.label : `${link.label}暂未开放`" :aria-disabled="!link.href || undefined" :tabindex="link.href ? undefined : -1" :data-social-platform="link.platform" :target="link.href?.startsWith('http') ? '_blank' : undefined" rel="noopener noreferrer"><i v-if="link.icon" :class="link.icon" aria-hidden="true"></i><span v-else aria-hidden="true">{{ link.text }}</span></a>
  </div>
</template>

<style scoped>
a[aria-disabled="true"] { opacity: .4; cursor: default; }
</style>
