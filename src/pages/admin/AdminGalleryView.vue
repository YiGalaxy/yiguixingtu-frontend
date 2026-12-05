<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminMedia, getAdminSiteSettings, updateAdminSiteSettings, uploadAdminMedia } from '@/services/api/adminApi'
import type { MediaAsset, SiteConfig } from '@/services/api/publicApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

type GalleryItem = NonNullable<SiteConfig['gallery']>[number]
const queryClient = useQueryClient()
const settings = useQuery({ queryKey: ['admin', 'site-settings'], queryFn: getAdminSiteSettings })
const items = ref<GalleryItem[]>([])
const page = ref(1)
const search = ref('')
const media = useQuery({ queryKey: computed(() => ['admin', 'media', 'gallery-picker', page.value, search.value]), queryFn: () => getAdminMedia({ page: page.value, size: 12, q: search.value || undefined }) })
const feedback = ref('')
const failed = ref(false)
const dirty = ref(false)
watch(() => settings.data.value, (value) => {
  if (value && !dirty.value) items.value = JSON.parse(JSON.stringify(value.gallery || []))
}, { immediate: true })
function add(image: MediaAsset): void {
  dirty.value = true
  items.value.push({ mediaId: image.id, url: image.url, title: image.alt || image.fileName.replace(/\.[^.]+$/, ''), description: '', sortOrder: items.value.length + 1, enabled: true })
  feedback.value = '图片已添加到待保存列表。'
  failed.value = false
}
function move(index: number, direction: number): void {
  const next = index + direction
  if (next < 0 || next >= items.value.length) return
  const list = [...items.value]
  ;[list[index], list[next]] = [list[next]!, list[index]!]
  items.value = list
  dirty.value = true
}
function mediaUrl(item: GalleryItem): string {
  return item.url || media.data.value?.items.find((image) => image.id === item.mediaId)?.url || ''
}
const save = useMutation({
  mutationFn: async () => {
    // Read the latest document so editing the gallery preserves other site settings.
    const latest = await getAdminSiteSettings()
    const gallery = items.value.map((item, index) => ({ ...item, sortOrder: index + 1 }))
    return updateAdminSiteSettings({ ...latest, gallery })
  },
  onSuccess: async (value) => { dirty.value = false; items.value = JSON.parse(JSON.stringify(value.gallery || [])); queryClient.setQueryData(['admin', 'site-settings'], value); await queryClient.invalidateQueries({ queryKey: ['public', 'site'] }); feedback.value = '首页图片墙已保存。'; failed.value = false; notifyAdmin(feedback.value) },
  onError: (error) => { feedback.value = error instanceof Error ? error.message : '保存失败，请重试。'; failed.value = true; notifyAdmin(feedback.value, 'error') },
})
const upload = useMutation({ mutationFn: (file: File) => uploadAdminMedia(file), onSuccess: async (image) => { add(image); notifyAdmin('图片已上传并添加到图片墙。'); await queryClient.invalidateQueries({ queryKey: ['admin', 'media'] }) }, onError: (error) => { feedback.value = error instanceof Error ? error.message : '上传失败'; failed.value = true; notifyAdmin(feedback.value, 'error') } })
function uploadFile(event: Event): void {
  const input = event.target as HTMLInputElement
  if (input.files?.[0]) upload.mutate(input.files[0])
  input.value = ''
}
async function removeItem(index: number): Promise<void> {
  const item = items.value[index]
  if (!item) return
  if (await confirmAdminAction({ title: '从首页图片墙移除？', message: '图片文件仍保留在媒体库中，只会解除它在首页图片墙中的展示。', confirmLabel: '移除图片' })) {
    items.value.splice(index, 1)
    dirty.value = true
  }
}
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">HOME GALLERY</p><h1>首页图片墙</h1><p>单独管理首页旋转展示的图片、图注和顺序。</p></div><button class="admin-primary-button" type="button" :disabled="save.isPending.value || settings.isPending.value || settings.isError.value" @click="save.mutate()">{{ save.isPending.value ? '正在保存…' : '保存图片墙' }}</button></section>
    <p v-if="settings.isPending.value" class="admin-state" role="status">正在读取图片墙…</p>
    <p v-else-if="settings.isError.value" role="alert">配置读取失败。<button type="button" @click="settings.refetch()">重试</button></p>
    <template v-else>
      <p class="muted-copy">从媒体库选择或上传图片；上移、下移调整顺序。关闭的图片不在首页展示。首次保存后会替换原来的默认图片。</p>
      <p v-if="feedback" class="form-message" :class="{ 'form-message-error': failed }" role="status">{{ feedback }}</p>
      <div class="gallery-admin-layout">
        <section class="admin-panel gallery-selection" aria-label="图片墙项目">
          <h2>展示图片（{{ items.length }}）</h2>
          <p v-if="!items.length" class="muted-copy">尚未添加图片。从右侧媒体库选择；保存空列表可清空首页图片墙。</p>
          <article v-for="(item, index) in items" :key="`${item.mediaId}-${index}`" class="gallery-edit-item">
            <img v-if="mediaUrl(item)" :src="mediaUrl(item)" :alt="item.title" loading="lazy" /><div v-else class="gallery-media-id">媒体 {{ item.mediaId }}</div>
            <div class="gallery-fields"><label>标题<input v-model="item.title" maxlength="160" @input="dirty = true" /></label><label>说明<textarea v-model="item.description" rows="2" maxlength="500" @input="dirty = true" /></label><label class="gallery-enabled"><input v-model="item.enabled" type="checkbox" @change="dirty = true" />在首页展示</label><div class="gallery-item-actions"><button type="button" :disabled="index === 0" @click="move(index, -1)">上移</button><button type="button" :disabled="index === items.length - 1" @click="move(index, 1)">下移</button><button type="button" @click="removeItem(index)">移除</button></div></div>
          </article>
        </section>
        <section class="admin-panel gallery-picker" aria-label="选择媒体">
          <header><h2>媒体库</h2><label class="upload-control">{{ upload.isPending.value ? '上传中…' : '上传图片' }}<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" :disabled="upload.isPending.value" @change="uploadFile" /></label></header>
          <label>搜索图片<input v-model="search" type="search" placeholder="文件名" @input="page = 1" /></label>
          <p v-if="media.isPending.value" role="status">正在读取媒体…</p><p v-else-if="media.isError.value" role="alert">媒体读取失败。<button type="button" @click="media.refetch()">重试</button></p>
          <div v-else class="gallery-picker-grid"><button v-for="image in media.data.value?.items || []" :key="image.id" type="button" :aria-label="`添加图片 ${image.fileName}`" @click="add(image)"><img :src="image.url" :alt="image.alt || image.fileName" loading="lazy" /><span>{{ image.fileName }}</span></button></div>
          <p v-if="media.data.value?.total === 0" class="muted-copy">媒体库暂无图片，请先上传。</p><div class="gallery-pagination"><button type="button" :disabled="page <= 1" @click="page--">上一页</button><span>第 {{ page }} 页</span><button type="button" :disabled="!media.data.value || page * 12 >= media.data.value.total" @click="page++">下一页</button></div>
        </section>
      </div>
    </template>
  </AdminLayout>
</template>

<style scoped>
.gallery-admin-layout { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(280px, 1fr); gap: 20px; align-items: start; }
.gallery-selection, .gallery-picker { padding: 20px; min-width: 0; }
h2 { color: #f4f4f4; font-size: 19px; margin-bottom: 18px; }
.gallery-edit-item { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 16px; padding: 18px 0; border-top: 1px solid #333; }
.gallery-edit-item > img { width: 120px; aspect-ratio: 3/4; object-fit: cover; }
.gallery-fields, label { display: grid; gap: 7px; color: #dedede; font-size: 13px; }
.gallery-fields { gap: 12px; }
input:not([type=checkbox]), textarea { width: 100%; min-width: 0; padding: 10px; background: #08090b; border: 1px solid #454545; color: #fff; }
.gallery-enabled, .gallery-item-actions, .gallery-pagination, .gallery-picker header { display: flex; align-items: center; gap: 10px; }
.gallery-pagination { margin-top: 18px; justify-content: space-between; }
.gallery-picker header { justify-content: space-between; flex-wrap: wrap; }
.upload-control { position: relative; padding: 7px 12px; }
.upload-control input[type=file] { position: absolute; width: 1px; height: 1px; min-height: 0; padding: 0; border: 0; overflow: hidden; opacity: 0; }
button { padding: 7px 10px; border: 1px solid #555; background: #16171b; color: #eee; cursor: pointer; }
button:disabled { opacity: .35; cursor: default; }
.gallery-picker-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 10px; margin-top: 16px; }
.gallery-picker-grid button { min-width: 0; padding: 0; text-align: left; }
.gallery-picker-grid img { width: 100%; aspect-ratio: 1; object-fit: cover; }
.gallery-picker-grid span { display: block; padding: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; }
@media(max-width: 1050px) { .gallery-admin-layout { grid-template-columns: 1fr; } }
@media(max-width: 480px) { .gallery-edit-item { grid-template-columns: 80px minmax(0,1fr); gap: 10px; } .gallery-edit-item > img { width: 80px; } .gallery-selection, .gallery-picker { padding: 12px; } }
</style>
