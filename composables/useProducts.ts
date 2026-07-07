import type { Category, NewProductPayload, Product } from '~/types/product.types'

export interface NewCategoryPayload {
  name: string
  image: string
}

export interface ProductQuery {
  offset?: number
  limit?: number
  title?: string
  categoryId?: number | null
  price_min?: number | null
  price_max?: number | null
}

/**
 * Products API layer. Endpoints follow the Platzi Fake Store API spec.
 * Pagination is server-driven via `offset`/`limit` query params.
 * The API does NOT support sort — sorting is applied client-side on the
 * current page (see pages/index.vue).
 */
export function useProducts() {
  const api = useApi()

  function fetchProducts(params: ProductQuery = {}) {
    const query: Record<string, unknown> = {
      offset: params.offset ?? 0,
      limit: params.limit ?? 12,
    }
    if (params.title) query.title = params.title
    if (params.categoryId) query.categoryId = params.categoryId
    if (typeof params.price_min === 'number' && !Number.isNaN(params.price_min)) {
      query.price_min = params.price_min
    }
    if (typeof params.price_max === 'number' && !Number.isNaN(params.price_max)) {
      query.price_max = params.price_max
    }

    return api.get<Product[]>('/products', { params: query })
  }

  function fetchCategories() {
    return api.get<Category[]>('/categories')
  }

  function createProduct(payload: NewProductPayload) {
    return api.post<Product>('/products', payload)
  }

  function createCategory(payload: NewCategoryPayload) {
    return api.post<Category>('/categories', payload)
  }

  function deleteProduct(id: number) {
    return api.delete<{ isDelete: boolean }>(`/products/${id}`)
  }

  return { fetchProducts, fetchCategories, createProduct, createCategory, deleteProduct }
}
