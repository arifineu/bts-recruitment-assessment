export interface ProductImage {
  id: number
  url: string
  // some Platzi variants return filename/alt — keep loose
  [key: string]: unknown
}

export interface Category {
  id: number
  name: string
  image: string
  creationAt?: string
  updatedAt?: string
}

export interface Product {
  id: number
  title: string
  price: number
  description: string
  category: Category
  images: string[]
  creationAt?: string
  updatedAt?: string
}

export interface ProductListParams {
  offset?: number
  limit?: number
  title?: string
  categoryId?: number
  price_min?: number
  price_max?: number
}

export interface NewProductPayload {
  title: string
  price: number
  description: string
  categoryId: number
  images: string[]
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  offset: number
  limit: number
}
