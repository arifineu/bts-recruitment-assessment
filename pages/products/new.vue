<template>
  <section class="mx-auto max-w-2xl space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Add a new product</h1>
      <p class="text-sm text-slate-600">
        Protected route — only available when signed in.
      </p>
    </div>

    <div class="card p-6">
      <ProductForm
        :categories="productsStore.categories"
        :categories-loading="productsStore.categoriesStatus === 'loading'"
        @cancel="onCancel"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
const productsStore = useProductsStore()

definePageMeta({ middleware: 'auth' })
useHead({ title: 'New product · BTS Store' })

onMounted(async () => {
  try {
    await productsStore.fetchCategories()
  } catch {
    // surfaced via UI; the select will remain empty
  }
})

function onCancel() {
  navigateTo('/')
}
</script>
