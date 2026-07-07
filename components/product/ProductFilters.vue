<template>
  <div class="card p-4 sm:p-5">
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <!-- Category filter (searchable) -->
      <UiCombobox
        v-model="categoryId"
        label="Category"
        placeholder="All categories"
        :options="categoryOptions"
      />

      <!-- Price min -->
      <UiInput
        v-model="priceMin"
        label="Min price"
        type="number"
        step="0.01"
        min="0"
        placeholder="0.00"
      />

      <!-- Price max -->
      <UiInput
        v-model="priceMax"
        label="Max price"
        type="number"
        step="0.01"
        min="0"
        placeholder="∞"
      />

      <!-- Sort (client-side within current page) -->
      <UiSelect
        v-model="sort"
        label="Sort by"
        :options="sortOptions"
        hint="Applied to the current page."
      />
    </div>

    <div class="mt-3 flex items-center justify-end">
      <button
        type="button"
        class="text-xs font-medium text-slate-600 hover:text-brand-700 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="!hasActiveFilters"
        @click="clear"
      >
        Clear filters
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Category } from '~/types/product.types'

export type SortKey = 'default' | 'price-asc' | 'price-desc' | 'title-asc' | 'title-desc'

const props = defineProps<{
  categories: Category[]
}>()

const categoryId = defineModel<number | string | null>('categoryId', { default: null })
const priceMin = defineModel<string | number | null>('priceMin', { default: null })
const priceMax = defineModel<string | number | null>('priceMax', { default: null })
const sort = defineModel<SortKey>('sort', { default: 'default' })

const categoryOptions = computed(() => [
  { value: '', label: 'All categories' },
  ...props.categories.map((c) => ({ value: c.id, label: c.name })),
])

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'title-asc', label: 'Name: A to Z' },
  { value: 'title-desc', label: 'Name: Z to A' },
]

const hasActiveFilters = computed(
  () =>
    categoryId.value !== null && categoryId.value !== '' ||
    priceMin.value !== null && priceMin.value !== '' ||
    priceMax.value !== null && priceMax.value !== '' ||
    sort.value !== 'default',
)

function clear() {
  categoryId.value = null
  priceMin.value = null
  priceMax.value = null
  sort.value = 'default'
}
</script>
