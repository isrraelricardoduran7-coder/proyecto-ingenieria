import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'
import type { User } from './auth'
import type { Product } from './products'
import type { Supplier } from './suppliers'

export type PurchaseStatus = 'PENDING' | 'APPROVED' | 'RECEIVED' | 'CANCELLED'

export interface PurchaseItem {
  id?: string
  productId: string
  product?: Product
  qty: number
  unitPrice: number
  lineTotal?: number
}

export interface Purchase {
  id: string
  supplierId: string
  supplier?: Supplier
  user?: Pick<User, 'id' | 'name' | 'email'>
  status: PurchaseStatus
  items: PurchaseItem[]
  total: number
  createdAt?: string
  receivedAt?: string | null
}

export interface PurchaseFilters {
  supplierId?: string
  status?: PurchaseStatus
  startDate?: string
  endDate?: string
}

export interface CreatePurchasePayload {
  supplierId: string
  items: Array<{
    productId: string
    qty: number
    unitPrice: number
  }>
}

export const usePurchasesStore = defineStore('purchases', () => {
  const purchases = ref<Purchase[]>([])
  const currentPurchase = ref<Purchase | null>(null)
  const loading = ref(false)

  async function fetchPurchases(filters?: PurchaseFilters): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<Purchase[]>('/purchases', { params: filters })
      purchases.value = data
    } finally {
      loading.value = false
    }
  }

  async function fetchPurchase(id: string): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<Purchase>(`/purchases/${id}`)
      currentPurchase.value = data
    } finally {
      loading.value = false
    }
  }

  async function createPurchase(payload: CreatePurchasePayload): Promise<Purchase> {
    loading.value = true
    try {
      const { data } = await api.post<Purchase>('/purchases', payload)
      purchases.value.unshift(data)
      return data
    } finally {
      loading.value = false
    }
  }

  async function updateStatus(id: string, status: PurchaseStatus): Promise<Purchase> {
    loading.value = true
    try {
      const { data } = await api.patch<Purchase>(`/purchases/${id}/status`, { status })
      const index = purchases.value.findIndex((purchase) => purchase.id === id)
      if (index !== -1) {
        purchases.value[index] = data
      }
      if (currentPurchase.value?.id === id) {
        currentPurchase.value = data
      }
      return data
    } finally {
      loading.value = false
    }
  }

  return {
    purchases,
    currentPurchase,
    loading,
    fetchPurchases,
    fetchPurchase,
    createPurchase,
    updateStatus,
  }
})
