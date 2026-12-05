<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { ApiError } from '@/services/api/client'
import { createAdminCategory, createAdminTag, deleteAdminCategory, deleteAdminTag, getAdminCategories, getAdminTags, updateAdminCategory, updateAdminTag } from '@/services/api/adminApi'
import type { Category, CategoryWrite, Tag, TagWrite } from '@/services/api/publicApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const queryClient = useQueryClient()
const categoriesQuery = useQuery({ queryKey: ['admin', 'categories'], queryFn: getAdminCategories })
const tagsQuery = useQuery({ queryKey: ['admin', 'tags'], queryFn: getAdminTags })
const categoryDrafts = ref<Category[]>([])
const tagDrafts = ref<Tag[]>([])
watch(() => categoriesQuery.data.value, (categories) => { categoryDrafts.value = (categories || []).map((category) => ({ ...category })) }, { immediate: true })
watch(() => tagsQuery.data.value, (tags) => { tagDrafts.value = (tags || []).map((tag) => ({ ...tag })) }, { immediate: true })
const newCategory = reactive<CategoryWrite>({ name: '', slug: '', description: '', sortOrder: 0, enabled: true })
const newTag = reactive<TagWrite>({ name: '', slug: '', description: '', sortOrder: 0, enabled: true })
const feedback = ref('')
const feedbackError = ref(false)
const retryTagUpdate = ref<{ id: number; data: TagWrite } | null>(null)

function showError(error: unknown, conflictText: string): void {
  feedbackError.value = true
  feedback.value = error instanceof ApiError && error.status === 409 ? `${conflictText}${error.message}` : error instanceof Error ? error.message : '操作失败，请稍后重试。'
  notifyAdmin(feedback.value, 'error')
}
function showSuccess(message: string): void { feedbackError.value = false; feedback.value = message; notifyAdmin(message) }
async function refreshTaxonomy(): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] }),
    queryClient.invalidateQueries({ queryKey: ['admin', 'tags'] }),
    queryClient.invalidateQueries({ queryKey: ['public', 'categories'] }),
  ])
}

const createCategoryMutation = useMutation({
  mutationFn: createAdminCategory,
  onSuccess: async () => { Object.assign(newCategory, { name: '', slug: '', description: '', sortOrder: 0, enabled: true }); showSuccess('分类已创建。'); await refreshTaxonomy() },
  onError: (error) => showError(error, '分类名称或 slug 已存在，无法创建：'),
})
const updateCategoryMutation = useMutation({
  mutationFn: ({ id, data }: { id: number; data: CategoryWrite }) => updateAdminCategory(id, data),
  onSuccess: async () => { showSuccess('分类已保存。'); await refreshTaxonomy() },
  onError: (error) => showError(error, '分类名称或 slug 已存在，无法保存：'),
})
const deleteCategoryMutation = useMutation({
  mutationFn: deleteAdminCategory,
  onSuccess: async () => { showSuccess('分类已删除。'); await refreshTaxonomy() },
  onError: (error) => showError(error, '分类仍有关联文章或资源，无法删除。请先解除关联；服务器说明：'),
})
const createTagMutation = useMutation({
  mutationFn: createAdminTag,
  onSuccess: async (tag) => { Object.assign(newTag, { name: '', slug: '', description: '', sortOrder: 0, enabled: true }); showSuccess(tag.enabled ? '标签已创建并启用。' : '标签已创建并停用。'); await refreshTaxonomy() },
  onError: (error) => showError(error, '标签名称或 slug 已存在，无法创建：'),
})
const updateTagMutation = useMutation({
  mutationFn: ({ id, data }: { id: number; data: TagWrite }) => updateAdminTag(id, data),
  onSuccess: async () => { retryTagUpdate.value = null; showSuccess('标签已保存。'); await refreshTaxonomy() },
  onError: (error, variables) => { retryTagUpdate.value = variables; showError(error, '标签名称或 slug 已存在，无法保存：') },
})
const deleteTagMutation = useMutation({
  mutationFn: deleteAdminTag,
  onSuccess: async () => { showSuccess('标签已删除。'); await refreshTaxonomy() },
  onError: (error) => showError(error, '标签仍有关联文章，无法删除。请先解除文章关联；服务器说明：'),
})

function saveCategory(category: Category): void {
  updateCategoryMutation.mutate({ id: category.id, data: { name: category.name.trim(), slug: category.slug.trim(), description: category.description || '', sortOrder: category.sortOrder, enabled: category.enabled } })
}
function saveTag(tag: Tag): void { updateTagMutation.mutate({ id: tag.id, data: { name: tag.name.trim(), slug: tag.slug.trim(), description: tag.description || '', sortOrder: tag.sortOrder, enabled: tag.enabled } }) }
async function confirmDeleteCategory(category: Category): Promise<void> {
  if (await confirmAdminAction({ title: '删除文章分类？', message: '将删除“' + category.name + '”。如果仍有关联文章，服务器会拒绝此操作。', confirmLabel: '删除分类' })) deleteCategoryMutation.mutate(category.id)
}
async function confirmDeleteTag(tag: Tag): Promise<void> {
  if (await confirmAdminAction({ title: '删除文章标签？', message: '将删除“' + tag.name + '”。如果仍有关联文章，服务器会拒绝此操作。', confirmLabel: '删除标签' })) deleteTagMutation.mutate(tag.id)
}
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">CONTENT TAXONOMY</p><h1>分类与标签</h1><p>维护文章分类、标签及其显示顺序。</p></div></section>
    <div v-if="feedback" class="taxonomy-feedback"><p class="form-message" :class="{ 'form-message-error': feedbackError }" role="status" aria-live="polite">{{ feedback }}</p><button v-if="retryTagUpdate" class="admin-secondary-button" type="button" :disabled="updateTagMutation.isPending.value" @click="updateTagMutation.mutate(retryTagUpdate)">重试保存标签</button></div>

    <section class="taxonomy-section">
      <header class="section-heading"><div><p class="eyebrow">CATEGORIES</p><h2>文章分类</h2></div></header>
      <form class="admin-panel taxonomy-create" @submit.prevent="createCategoryMutation.mutate({ ...newCategory, name: newCategory.name.trim(), slug: newCategory.slug.trim() })">
        <label>名称<input v-model="newCategory.name" maxlength="80" required placeholder="例如：城市漫游" /></label>
        <label>Slug<input v-model="newCategory.slug" maxlength="100" required placeholder="city-walk" /></label>
        <label>描述<input v-model="newCategory.description" maxlength="500" placeholder="分类简介（可选）" /></label>
        <label>排序<input v-model.number="newCategory.sortOrder" type="number" /></label>
        <label class="taxonomy-enabled"><input v-model="newCategory.enabled" type="checkbox" />启用</label>
        <button class="admin-primary-button" type="submit" :disabled="createCategoryMutation.isPending.value">添加分类</button>
      </form>
      <p v-if="categoriesQuery.isPending.value" class="admin-state" role="status">正在读取分类……</p>
      <div v-else-if="categoriesQuery.isError.value" class="admin-state admin-error" role="alert">分类读取失败。<button class="admin-secondary-button" type="button" @click="categoriesQuery.refetch()">重试</button></div>
      <p v-else-if="!categoriesQuery.data.value?.length" class="admin-state">还没有分类。</p>
      <div v-else class="taxonomy-list">
        <div class="taxonomy-list-heading" aria-hidden="true"><span>分类名称</span><span>Slug</span><span>排序</span><span>状态</span><span>操作</span></div>
        <article v-for="category in categoryDrafts" :key="category.id" class="admin-panel taxonomy-item">
          <label><span class="sr-only">分类名称</span><input v-model="category.name" maxlength="80" required aria-label="分类名称" /></label>
          <label><span class="sr-only">Slug</span><input v-model="category.slug" maxlength="100" required aria-label="分类 Slug" /></label>
          <label><span class="sr-only">排序</span><input v-model.number="category.sortOrder" type="number" aria-label="分类排序" /></label>
          <label class="taxonomy-enabled"><input v-model="category.enabled" type="checkbox" />启用</label>
          <div class="taxonomy-actions"><details class="taxonomy-description"><summary>描述</summary><label><span class="sr-only">分类描述</span><input v-model="category.description" maxlength="500" aria-label="分类描述" placeholder="分类简介（可选）" /></label></details><button class="admin-secondary-button" type="button" :disabled="updateCategoryMutation.isPending.value" @click="saveCategory(category)">保存</button><button class="taxonomy-delete" type="button" :disabled="deleteCategoryMutation.isPending.value" @click="confirmDeleteCategory(category)">删除</button></div>
        </article>
      </div>
    </section>

    <section class="taxonomy-section">
      <header class="section-heading"><div><p class="eyebrow">TAGS</p><h2>文章标签</h2></div></header>
      <form class="admin-panel taxonomy-create taxonomy-tag-create" @submit.prevent="createTagMutation.mutate({ ...newTag, name: newTag.name.trim(), slug: newTag.slug.trim() })">
        <label>名称<input v-model="newTag.name" maxlength="80" required placeholder="例如：慢行" /></label><label>Slug<input v-model="newTag.slug" maxlength="100" required placeholder="slow-walk" /></label><label>描述<input v-model="newTag.description" maxlength="500" placeholder="标签简介（可选）" /></label><label>排序<input v-model.number="newTag.sortOrder" type="number" /></label><label class="taxonomy-enabled"><input v-model="newTag.enabled" type="checkbox" />启用</label><button class="admin-primary-button" type="submit" :disabled="createTagMutation.isPending.value">添加标签</button>
      </form>
      <p v-if="tagsQuery.isPending.value" class="admin-state" role="status">正在读取标签……</p>
      <div v-else-if="tagsQuery.isError.value" class="admin-state admin-error" role="alert">标签读取失败。<button class="admin-secondary-button" type="button" @click="tagsQuery.refetch()">重试</button></div>
      <p v-else-if="!tagsQuery.data.value?.length" class="admin-state">还没有标签。</p>
      <div v-else class="taxonomy-list">
        <div class="taxonomy-list-heading" aria-hidden="true"><span>标签名称</span><span>Slug</span><span>排序</span><span>状态</span><span>操作</span></div>
        <article v-for="tag in tagDrafts" :key="tag.id" class="admin-panel taxonomy-item taxonomy-tag-item"><label><span class="sr-only">标签名称</span><input v-model="tag.name" maxlength="80" required aria-label="标签名称" /></label><label><span class="sr-only">Slug</span><input v-model="tag.slug" maxlength="100" required aria-label="标签 Slug" /></label><label><span class="sr-only">排序</span><input v-model.number="tag.sortOrder" type="number" aria-label="标签排序" /></label><label class="taxonomy-enabled"><input v-model="tag.enabled" type="checkbox" :aria-label="tag.enabled ? '停用标签' : '启用标签'" />启用</label><div class="taxonomy-actions"><details class="taxonomy-description"><summary>描述</summary><label><span class="sr-only">标签描述</span><input v-model="tag.description" maxlength="500" aria-label="标签描述" placeholder="标签简介（可选）" /></label></details><button class="admin-secondary-button" type="button" :disabled="updateTagMutation.isPending.value" @click="saveTag(tag)">保存</button><button class="taxonomy-delete" type="button" :disabled="deleteTagMutation.isPending.value" @click="confirmDeleteTag(tag)">删除</button></div></article>
      </div>
    </section>
  </AdminLayout>
</template>
