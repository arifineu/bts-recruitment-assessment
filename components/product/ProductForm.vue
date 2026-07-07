<template>
  <form class="space-y-5" novalidate @submit.prevent="onSubmit">
    <!-- Form-level error banner: shown when POST /products fails -->
    <div
      v-if="submitError"
      class="flex items-start gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-inset ring-red-200"
      role="alert"
    >
      <svg class="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v5M12 16h.01" />
      </svg>
      <div class="flex-1">
        <p class="font-semibold">Failed to add product</p>
        <p class="mt-0.5 break-words">{{ submitError }}</p>
      </div>
      <button type="button" class="text-red-500 hover:text-red-700" aria-label="Dismiss" @click="submitError = null">
        &times;
      </button>
    </div>

    <!-- Title with live character count -->
    <div>
      <div class="flex items-center justify-between">
        <label for="title" class="label">
          Title
          <span class="text-red-500" aria-hidden="true">*</span>
          <span class="sr-only">(required)</span>
        </label>
        <span
          class="text-xs tabular-nums"
          :class="titleCount >= TITLE_MAX ? 'text-red-600 font-semibold' : 'text-slate-500'"
        >{{ titleCount }}/{{ TITLE_MAX }}</span>
      </div>
      <input
        id="title"
        v-model="title"
        type="text"
        placeholder="Product title"
        :maxlength="TITLE_MAX"
        class="input mt-1.5"
      >
      <p v-if="errors.title" class="error-text">{{ errors.title }}</p>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UiInput
        id="price"
        v-model="price"
        label="Price (USD)"
        type="number"
        step="0.01"
        placeholder="0.00"
        :error="errors.price"
        required
      />

      <!-- Searchable category combobox with inline "Create category" action -->
      <UiCombobox
        id="categoryId"
        v-model="categoryId"
        label="Category"
        placeholder="Search categories…"
        :options="categoryOptions"
        :disabled="categoriesLoading"
        :error="errors.categoryId"
        :hint="categoriesLoading ? 'Loading categories…' : undefined"
        required
      >
        <template #label-suffix>
          <button
            type="button"
            class="text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline hover:cursor-pointer"
            @click="createCategoryOpen = true"
          >
            + Create category
          </button>
        </template>
      </UiCombobox>
    </div>

    <UiTextarea
      id="description"
      v-model="description"
      label="Description"
      placeholder="Describe the product"
      :rows="4"
      :error="errors.description"
      required
    />

    <UiInput
      id="images"
      v-model="images"
      label="Image URLs"
      placeholder="https://…, https://…"
      :error="errors.images"
      hint="Comma-separated list of image URLs. At least one is required."
      required
    />

    <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
      <UiButton type="button" variant="ghost" :disabled="loading" @click="$emit('cancel')">
        Cancel
      </UiButton>
      <UiButton type="submit" :loading="loading">Add product</UiButton>
    </div>

    <CreateCategoryModal
      :open="createCategoryOpen"
      @close="createCategoryOpen = false"
      @created="onCategoryCreated"
    />
  </form>
</template>

<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import type { Category, NewProductPayload, Product } from '~/types/product.types'
import CreateCategoryModal from '~/components/category/CreateCategoryModal.vue'

const TITLE_MAX = 150

const props = defineProps<{ categories: Category[]; categoriesLoading: boolean }>()
const emit = defineEmits<{
  submit: [payload: NewProductPayload]
  cancel: []
  created: [product: Product]
}>()

const productsStore = useProductsStore()
const toast = useToast()
const router = useRouter()

const createCategoryOpen = ref(false)
const submitError = ref<string | null>(null)

const categoryOptions = computed(() =>
  props.categories.map((c) => ({ value: c.id, label: c.name })),
)

const schema = toTypedSchema(
  z.object({
    title: z.string().min(1, 'Title is required').max(150, 'Title is too long'),
    price: z
      .union([z.number(), z.string()])
      .transform((v) => (typeof v === 'string' ? parseFloat(v) : v))
      .refine((v) => !Number.isNaN(v) && v > 0, 'Price must be greater than 0'),
    description: z.string().min(1, 'Description is required'),
    categoryId: z
      .union([z.number(), z.string()])
      .transform((v) => (typeof v === 'string' ? Number(v) : v))
      .refine((v) => Number.isInteger(v) && v > 0, 'Select a category'),
    images: z
      .string()
      .min(1, 'At least one image URL is required')
      .transform((v) =>
        v
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      )
      .refine((arr) => arr.length > 0, 'At least one image URL is required')
      .refine(
        (arr) => arr.every((u) => /^https?:\/\/.+/i.test(u)),
        'Each entry must be a valid http(s):// URL',
      ),
  }),
)

const { handleSubmit, errors } = useForm({
  validationSchema: schema,
  initialValues: {
    title: '',
    price: '' as string | number,
    description: '',
    categoryId: '' as string | number,
    images: '',
  },
})

const { value: title } = useField<string>('title')
const { value: price } = useField<string | number>('price')
const { value: description } = useField<string>('description')
const { value: categoryId } = useField<string | number>('categoryId')
const { value: images } = useField<string>('images')

const titleCount = computed(() => title.value?.length ?? 0)

function onCategoryCreated(category: Category) {
  // The store already re-fetched and upserted; auto-select the new category.
  categoryId.value = category.id
}

const loading = ref(false)

const onSubmit = handleSubmit(async (values) => {
  submitError.value = null
  loading.value = true
  try {
    const payload: NewProductPayload = {
      title: values.title,
      price: Number(values.price),
      description: values.description,
      categoryId: Number(values.categoryId),
      images: values.images, // schema already parsed to string[]
    }

    const product = await productsStore.createProduct(payload)
    toast.success(
      'Product added',
      `"${product.title}" was added to your catalog.`,
    )
    emit('created', product)
    await router.push('/')
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to add product'
    submitError.value = message
    toast.error('Could not add product', message)
  } finally {
    loading.value = false
  }
})
</script>
