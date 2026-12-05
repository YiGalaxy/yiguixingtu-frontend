<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getSite } from '@/services/api/publicApi'
import SocialLinks from '@/components/SocialLinks.vue'

const site = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
const location = computed(() => site.data.value?.location?.trim() || '常住四川，偶尔去旅行')
const contactEmail = computed(() => site.data.value?.contactEmail?.trim() || '2175548220@qq.com')
</script>

<template>
  <div class="contact-infos mt-40">
    <div class="contact-list mobile_contact mb-40">
      <h4>联系{{ site.data.value?.authorName?.trim() || '我们' }}</h4>
      <span class="sidebar-address"><i class="fal fa-map-marker-alt"></i><span>{{ location }}</span></span>
      <a href="/contact"><i class="fal fa-phone"></i><span>欢迎通过留言联系我</span></a>
      <a v-if="contactEmail" :href="'mailto:' + contactEmail" class="theme-3"><i class="fal fa-envelope"></i><span>{{ contactEmail }}</span></a>
    </div>
    <SocialLinks class="top_social footer_social offset_social mt-40 mb-30 public-sidebar-social" />
  </div>
</template>
