<template>
  <article class="card group overflow-hidden">
    <div class="relative aspect-square w-full overflow-hidden bg-slate-100">
      <img
        v-if="primaryImage"
        :src="primaryImage"
        :alt="product.title"
        loading="lazy"
        class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        @error="onImgError"
      />
      <div v-else class="flex h-full w-full items-center justify-center text-slate-400">
        <span class="text-xs">No image</span>
      </div>
      <span
        v-if="product.category?.name"
        class="absolute left-2 top-2 rounded-full bg-white/85 px-2 py-0.5 text-xs font-medium text-slate-700 backdrop-blur"
      >
        {{ product.category.name }}
      </span>
    </div>

    <div class="space-y-1.5 p-4">
      <h3 class="line-clamp-2 text-sm font-semibold text-slate-900" :title="product.title">
        {{ product.title }}
      </h3>
      <p class="text-base font-semibold text-brand-700">{{ formattedPrice }}</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{ product: Product }>()

const primaryImage = computed(() => {
  const url = props.product.images?.[0]
  if (!url) return ''
  return Array.isArray(url) ? (url[0] as string) || '' : url
})

const formattedPrice = computed(() =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(props.product.price),
)

const visible = ref(true)
watch(primaryImage, () => (visible.value = true))
function onImgError(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
</script>
