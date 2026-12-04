<script setup lang="ts">
import { computed } from 'vue'
import { renderMarkdown } from '@/features/content/renderMarkdown'

const props = defineProps<{ markdown: string }>()
const safeHtml = computed(() => renderMarkdown(props.markdown))
</script>

<template>
  <div class="markdown-content" v-html="safeHtml" />
</template>
