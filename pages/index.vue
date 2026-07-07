<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Products</h1>
        <p class="text-sm text-slate-600">
          Browse the catalog. Server-driven pagination via the Platzi Fake Store API.
        </p>
      </div>
      <div class="w-full sm:max-w-xs">
        <ProductSearchBar v-model="search" />
      </div>
    </div>

    <ProductFilters
      v-model:category-id="filters.categoryId"
      v-model:price-min="filters.priceMin"
      v-model:price-max="filters.priceMax"
      v-model:sort="filters.sort"
      :categories="productsStore.categories"
    />

    <ProductList
      :items="displayItems"
      :loading="loading"
      :error="error"
      :empty-hint="emptyHint"
      @retry="load"
    />

    <ProductPagination
      :page="page"
      :page-size="pageSize"
      :total="total"
      @update:page="onPageChange"
    />
  </section>
</template>

<script setup lang="ts">
import type { Product } from '~/types/product.types'
import type { SortKey } from '~/components/product/ProductFilters.vue'

useHead({ title: 'Products · BTS Store' })

const productsStore = useProductsStore()
const { fetchProducts } = useProducts()

const pageSize = 12
const page = ref(1)
const search = ref('')
const total = ref(0)

const filters = reactive({
  categoryId: null as number | string | null,
  priceMin: null as number | string | null,
  priceMax: null as number | string | null,
  sort: 'default' as SortKey,
})

const loading = computed(() => productsStore.isLoading)
const error = computed(() => (productsStore.hasError ? productsStore.error : null))

// Sort is applied client-side on the current page (the API has no sort param).
const displayItems = computed<Product[]>(() => {
  const items = [...productsStore.items]
  switch (filters.sort) {
    case 'price-asc':
      return items.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return items.sort((a, b) => b.price - a.price)
    case 'title-asc':
      return items.sort((a, b) => a.title.localeCompare(b.title))
    case 'title-desc':
      return items.sort((a, b) => b.title.localeCompare(a.title))
    default:
      return items
  }
})

const emptyHint = computed(() => {
  if (search.value) return `No matches for "${search.value}".`
  if (filters.categoryId || filters.priceMin || filters.priceMax) {
    return 'No products match your filters.'
  }
  return 'No products yet.'
})

// Debounced reload — coalesces search + filter input into a single API call
// after the user stops typing for 300ms.
let reloadTimer: ReturnType<typeof setTimeout> | null = null
function scheduleReload() {
  if (reloadTimer) clearTimeout(reloadTimer)
  reloadTimer = setTimeout(load, 300)
}

watch(search, scheduleReload)
watch(() => filters.categoryId, scheduleReload)
watch(() => filters.priceMin, scheduleReload)
watch(() => filters.priceMax, scheduleReload)
// Sort is client-side — no API call needed.

async function load() {
  productsStore.setLoading()
  try {
    const items = await fetchProducts({
      offset: (page.value - 1) * pageSize,
      limit: pageSize,
      title: search.value.trim() || undefined,
      categoryId: toNumberOrNull(filters.categoryId),
      price_min: toNumberOrNull(filters.priceMin) ?? undefined,
      price_max: toNumberOrNull(filters.priceMax) ?? undefined,
    })
    total.value = inferTotal(items.length)
    productsStore.setItems(items, total.value)
  } catch (e) {
    productsStore.setError(e instanceof Error ? e.message : 'Failed to load products')
  }
}

function toNumberOrNull(v: number | string | null): number | null {
  if (v === null || v === '') return null
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? n : null
}

// The API doesn't return a total — derive one from current page fullness.
function inferTotal(returnedCount: number) {
  const isFirstPage = page.value === 1
  const isPageFull = returnedCount === pageSize
  if (isFirstPage) {
    return isPageFull ? pageSize + 1 : returnedCount
  }
  return isPageFull ? page.value * pageSize + 1 : page.value * pageSize
}

function onPageChange(next: number) {
  page.value = next
  load()
}

// Reset to page 1 whenever the result set would change.
watch(search, () => (page.value = 1))
watch(() => filters.categoryId, () => (page.value = 1))
watch(() => filters.priceMin, () => (page.value = 1))
watch(() => filters.priceMax, () => (page.value = 1))

onMounted(async () => {
  load()
  // Categories power both the filter and the create-product modal.
  try {
    await productsStore.fetchCategories()
  } catch {
    /* surfaced elsewhere */
  }
})
</script>
