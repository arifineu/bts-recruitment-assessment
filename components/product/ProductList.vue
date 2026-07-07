<template>
  <div>
    <div v-if="loading" class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <div v-for="n in 8" :key="n" class="card overflow-hidden">
        <div class="aspect-square w-full animate-pulse bg-slate-200" />
        <div class="space-y-2 p-4">
          <div class="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
          <div class="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    </div>

    <div
      v-else-if="error"
      class="flex flex-col items-center justify-center gap-3 rounded-xl bg-white p-10 text-center ring-1 ring-slate-200"
    >
      <p class="text-base font-semibold text-slate-900">Couldn't load products</p>
      <p class="max-w-md text-sm text-slate-600">{{ error }}</p>
      <UiButton variant="secondary" @click="$emit('retry')">Try again</UiButton>
    </div>

    <div
      v-else-if="!items.length"
      class="flex flex-col items-center justify-center gap-2 rounded-xl bg-white p-12 text-center ring-1 ring-slate-200"
    >
      <p class="text-base font-semibold">No products found</p>
      <p class="text-sm text-slate-600">
        {{ emptyHint || 'Try a different search.' }}
      </p>
    </div>

    <div v-else class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <ProductCard v-for="p in items" :key="p.id" :product="p" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/types/product.types'

defineProps<{
  items: Product[]
  loading: boolean
  error?: string | null
  emptyHint?: string
}>()

defineEmits<{ retry: [] }>()
</script>
