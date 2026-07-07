import { defineStore } from 'pinia'
import type { Category, NewProductPayload, Product } from '~/types/product.types'

interface State {
  items: Product[]
  total: number
  categories: Category[]
  status: 'idle' | 'loading' | 'error' | 'ready'
  error: string | null
  categoriesStatus: 'idle' | 'loading' | 'ready' | 'error'
}

export const useProductsStore = defineStore('products', {
  state: (): State => ({
    items: [],
    total: 0,
    categories: [],
    status: 'idle',
    error: null,
    categoriesStatus: 'idle',
  }),

  getters: {
    isLoading: (s) => s.status === 'loading',
    hasError: (s) => s.status === 'error',
    isEmpty: (s) => s.status === 'ready' && s.items.length === 0,
  },

  actions: {
    setItems(items: Product[], total: number) {
      this.items = items
      this.total = total
      this.status = 'ready'
      this.error = null
    },

    setLoading() {
      this.status = 'loading'
      this.error = null
    },

    setError(message: string) {
      this.status = 'error'
      this.error = message
    },

    addProductLocal(product: Product) {
      // Optimistically prepend so it appears without a full reload/refetch.
      this.items = [product, ...this.items.filter((p) => p.id !== product.id)]
      this.total += 1
    },

    removeProductLocal(id: number) {
      const existed = this.items.some((p) => p.id === id)
      this.items = this.items.filter((p) => p.id !== id)
      if (existed) this.total = Math.max(0, this.total - 1)
    },

    async deleteProduct(id: number) {
      const { deleteProduct } = useProducts()
      await deleteProduct(id)
      this.removeProductLocal(id)
    },

    setCategories(categories: Category[]) {
      this.categories = categories
      this.categoriesStatus = 'ready'
    },

    async fetchCategories(force = false) {
      if (!force && (this.categoriesStatus === 'ready' || this.categoriesStatus === 'loading')) return
      this.categoriesStatus = 'loading'
      const { fetchCategories } = useProducts()
      try {
        const cats = await fetchCategories()
        this.setCategories(cats)
        return cats
      } catch (e) {
        this.categoriesStatus = 'error'
        throw e
      }
    },

    upsertCategory(category: Category) {
      const existing = this.categories.findIndex((c) => c.id === category.id)
      if (existing >= 0) {
        this.categories[existing] = category
      } else {
        this.categories = [...this.categories, category]
      }
    },

    async createProduct(payload: NewProductPayload): Promise<Product> {
      const { createProduct } = useProducts()
      const product = await createProduct(payload)
      this.addProductLocal(product)
      return product
    },
  },
})
