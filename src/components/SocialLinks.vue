<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getSite } from '@/services/api/publicApi'
import { socialPlatforms, socialUrl } from '@/features/site/socialLinks'

const site = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
const root = ref<HTMLElement | null>(null)
const activeAccount = ref<string | null>(null)
const links = computed(() => (site.data.value?.socialLinks || [])
  .filter((link) => link.enabled)
  .map((configured) => {
    const platform = socialPlatforms.find((item) => item.platform === configured.platform)
    if (!platform) return null
    const account = configured.platform === 'qq' || configured.platform === 'wechat'
      ? socialAccount(configured.platform, configured.url)
      : ''
    const href = account ? undefined : socialUrl(configured.url)
    if (!account && !href) return null
    return { ...platform, label: configured.label || platform.label, href, account, order: configured.sortOrder }
  })
  .filter((link): link is NonNullable<typeof link> => link !== null)
  .sort((a, b) => a.order - b.order))

function socialAccount(platform: string, value: string): string {
  const account = value.trim()
  if (platform === 'qq') {
    try {
      const parsed = new URL(account)
      const number = parsed.searchParams.get('uin') || parsed.hostname.match(/^(\d+)\./)?.[1]
      if (number) return number
    } catch {
      return account
    }
  }
  return account
}

function toggleAccount(platform: string): void {
  activeAccount.value = activeAccount.value === platform ? null : platform
}

function closeAccountPopover(event: MouseEvent): void {
  if (event.target instanceof Node && !root.value?.contains(event.target)) activeAccount.value = null
}

function closeAccountPopoverOnEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') activeAccount.value = null
}

onMounted(() => {
  document.addEventListener('click', closeAccountPopover)
  document.addEventListener('keydown', closeAccountPopoverOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeAccountPopover)
  document.removeEventListener('keydown', closeAccountPopoverOnEscape)
})
</script>

<template>
  <div ref="root" aria-label="社交媒体">
    <span v-for="link in links" :key="link.platform" class="social-link-wrap" :data-social-platform="link.platform">
      <button v-if="link.account" class="social-account-trigger" type="button" :aria-label="`显示${link.label}账号`" :aria-expanded="activeAccount === link.platform" @click="toggleAccount(link.platform)"><i v-if="link.icon" :class="link.icon" aria-hidden="true"></i><span v-else aria-hidden="true">{{ link.text }}</span></button>
      <a v-else :href="link.href" :aria-label="link.label" :title="link.label" :data-social-platform="link.platform" :target="link.href?.startsWith('http') ? '_blank' : undefined" rel="noopener noreferrer"><i v-if="link.icon" :class="link.icon" aria-hidden="true"></i><span v-else aria-hidden="true">{{ link.text }}</span></a>
      <span v-if="link.account && activeAccount === link.platform" class="social-account-popover" role="status">{{ link.label }}号：{{ link.account }}</span>
    </span>
  </div>
</template>

<style scoped>
.social-link-wrap { position: relative; display: inline-flex; }
.social-account-trigger { padding: 0; border: 0; background: transparent; color: inherit; font: inherit; line-height: inherit; cursor: pointer; }
.social-account-popover { position: absolute; z-index: 100; bottom: calc(100% + 10px); left: 50%; width: max-content; max-width: min(84vw, 270px); padding: 9px 12px; transform: translateX(-50%); border: 1px solid #bbb; background: #101115; box-shadow: 3px 3px 0 #555; color: #fff; font-size: 13px; line-height: 1.5; }
</style>
