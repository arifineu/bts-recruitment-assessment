<template>
  <UiModal :open="open" title="Create category" @close="emit('close')">
    <form class="space-y-4" novalidate @submit.prevent="onSubmit">
      <UiInput
        id="category-name"
        v-model="name"
        label="Name"
        placeholder="e.g. Electronics"
        :error="errors.name"
      />
      <UiInput
        id="category-image"
        v-model="image"
        label="Image URL"
        placeholder="https://…"
        :error="errors.image"
        hint="Required by the Platzi Fake Store API."
      />

      <p v-if="serverError" class="error-text">{{ serverError }}</p>

      <div class="flex items-center justify-end gap-2 pt-2">
        <UiButton type="button" variant="ghost" :disabled="loading" @click="emit('close')">Cancel</UiButton>
        <UiButton type="submit" :loading="loading">Create category</UiButton>
      </div>
    </form>
  </UiModal>
</template>

<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import type { Category } from '~/types/product.types'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{
  close: []
  created: [category: Category]
}>()

const productsStore = useProductsStore()
const toast = useToast()

const schema = toTypedSchema(
  z.object({
    name: z.string().min(1, 'Name is required').max(64, 'Name is too long'),
    image: z.string().min(1, 'Image URL is required').url('Enter a valid URL'),
  }),
)

const { handleSubmit, errors } = useForm({
  validationSchema: schema,
  initialValues: { name: '', image: 'https://placehold.co/200' },
})

const { value: name } = useField<string>('name')
const { value: image } = useField<string>('image')

const loading = ref(false)
const serverError = ref<string | null>(null)

// Reset state whenever the modal is opened.
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      serverError.value = null
      loading.value = false
    }
  },
)

const onSubmit = handleSubmit(async (values) => {
  serverError.value = null
  loading.value = true
  try {
    const category = await useProducts().createCategory({
      name: values.name,
      image: values.image,
    })
    // Refresh the cache so all consumers see the new entry.
    await productsStore.fetchCategories(true)
    productsStore.upsertCategory(category)
    toast.success('Category created', category.name)
    emit('created', category)
    emit('close')
  } catch (e) {
    serverError.value = e instanceof Error ? e.message : 'Failed to create category'
  } finally {
    loading.value = false
  }
})
</script>
