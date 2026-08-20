import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'

export interface ProductStock {
  productId: string
  quantity: number
  reservedQuantity: number
  version: number
  lastUpdated?: string
}

export interface Category {
  id: string
  name: string
}

export interface Product {
  id: string
  sku: string
  name: string
  description?: string | null
  unitPrice: number
  unit: string
  categoryId: string
  category?: Category
  reorderPoint: number
  imageUrl?: string | null
  stock?: ProductStock | null
  createdAt?: string
}

export interface ProductPayload {
  sku: string
  name: string
  description?: string
  unitPrice: number
  unit: string
  categoryId: string
  reorderPoint: number
  imageUrl?: string
}

export interface ProductFilters {
  name?: string
  categoryId?: string
  sku?: string
  minPrice?: number
  maxPrice?: number
}

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const currentProduct = ref<Product | null>(null)
  const loading = ref(false)

  async function fetchProducts(filters?: ProductFilters): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<Product[]>('/products', { params: filters })
      products.value = data
    } finally {
      loading.value = false
    }
  }

  async function fetchCategories(): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<Category[]>('/products/categories')
      categories.value = data
    } finally {
      loading.value = false
    }
  }

  async function fetchProduct(id: string): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<Product>(`/products/${id}`)
      currentProduct.value = data
    } finally {
      loading.value = false
    }
  }

  async function createProduct(productData: ProductPayload): Promise<Product> {
    loading.value = true
    try {
      const { data } = await api.post<Product>('/products', productData)
      products.value.unshift(data)
      return data
    } finally {
      loading.value = false
    }
  }

  async function updateProduct(id: string, productData: Partial<ProductPayload>): Promise<Product> {
    loading.value = true
    try {
      const { data } = await api.put<Product>(`/products/${id}`, productData)
      const index = products.value.findIndex((product) => product.id === id)
      if (index !== -1) {
        products.value[index] = data
      }
      if (currentProduct.value?.id === id) {
        currentProduct.value = data
      }
      return data
    } finally {
      loading.value = false
    }
  }

  async function deleteProduct(id: string): Promise<void> {
    loading.value = true
    try {
      await api.delete(`/products/${id}`)
      products.value = products.value.filter((product) => product.id !== id)
      if (currentProduct.value?.id === id) {
        currentProduct.value = null
      }
    } finally {
      loading.value = false
    }
  }

  return {
    products,
    categories,
    currentProduct,
    loading,
    fetchProducts,
    fetchCategories,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct,
  }
})
