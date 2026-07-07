<template>
  <article class="card group relative overflow-hidden">
    <div class="relative aspect-square w-full overflow-hidden bg-slate-100">
      <img
        v-if="primaryImage"
        :src="primaryImage"
        :alt="product.title"
        loading="lazy"
        class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        @error="onImgError"
      >
      <div v-else class="flex h-full w-full items-center justify-center text-slate-400">
        <span class="text-xs">No image</span>
      </div>
      <span
        v-if="product.category?.name"
        class="absolute left-2 top-2 rounded-full bg-white/85 px-2 py-0.5 text-xs font-medium text-slate-700 backdrop-blur"
      >
        {{ product.category.name }}
      </span>

      <!-- Delete button — only when authenticated -->
      <button
        v-if="deletable"
        type="button"
        class="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200 backdrop-blur transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
        :aria-label="`Delete ${product.title}`"
        :title="`Delete ${product.title}`"
        @click.stop="confirmOpen = true"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
          <path d="M10 11v6M14 11v6" />
        </svg>
      </button>
    </div>

    <div class="space-y-1.5 p-4">
      <h3 class="line-clamp-2 text-sm font-semibold text-slate-900" :title="product.title">
        {{ product.title }}
      </h3>
      <p class="text-base font-semibold text-brand-700">{{ formattedPrice }}</p>
    </div>

    <!-- Confirm deletion -->
    <UiModal :open="confirmOpen" title="Delete product" @close="confirmOpen = false">
      <div class="space-y-4">
        <p class="text-sm text-slate-600">
          Are you sure you want to delete
          <span class="font-semibold text-slate-900">{{ product.title }}</span>?
          This cannot be undone.
        </p>
        <div
          v-if="deleteError"
          class="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-inset ring-red-200 break-words"
          role="alert"
        >
          {{ deleteError }}
        </div>
        <div class="flex items-center justify-end gap-2 pt-1">
          <UiButton type="button" variant="ghost" :disabled="deleting" @click="confirmOpen = false">
            Cancel
          </UiButton>
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            :disabled="deleting"
            @click="onDelete"
          >
            <UiSpinner v-if="deleting" size="sm" class="h-4 w-4" />
            {{ deleting ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </UiModal>
  </article>
</template>

<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{ product: Product }>()

const auth = useAuthStore()
const productsStore = useProductsStore()
const toast = useToast()

const deletable = computed(() => auth.isAuthenticated)

const primaryImage = computed(() => {
  const url = props.product.images?.[0]
  if (!url) return ''
  return Array.isArray(url) ? (url[0] as string) || '' : url
})

const formattedPrice = computed(() =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(props.product.price),
)

const confirmOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)

watch(confirmOpen, (isOpen) => {
  if (!isOpen) deleteError.value = null
})

async function onDelete() {
  deleteError.value = null
  deleting.value = true
  try {
    await productsStore.deleteProduct(props.product.id)
    toast.success('Product deleted', `"${props.product.title}" was removed.`)
    confirmOpen.value = false
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to delete product'
    deleteError.value = message
    toast.error('Could not delete product', message)
  } finally {
    deleting.value = false
  }
}

function onImgError(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
</script>
