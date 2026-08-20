import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'

export interface StockItem {
  id: string
  sku: string
  name: string
  category: string
  unit: string
  unitPrice: number
  quantity: number
  reservedQuantity: number
  reorderPoint: number
  alert: boolean
  lastUpdated?: string
}

export interface InventoryMovement {
  id: string
  productId: string
  product?: {
    sku: string
    name: string
    unit: string
  }
  qty: number
  type: 'IN' | 'OUT'
  referenceType: string
  referenceId?: string | null
  createdBy?: string
  createdAt?: string
}

export interface MovementFilters {
  productId?: string
  startDate?: string
  endDate?: string
}

export interface CreateMovementPayload {
  productId: string
  qty: number
  type: 'IN' | 'OUT'
  referenceType: string
}

export const useInventoryStore = defineStore('inventory', () => {
  const stockList = ref<StockItem[]>([])
  const movements = ref<InventoryMovement[]>([])
  const loading = ref(false)

  async function fetchStock(): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<StockItem[]>('/inventory')
      stockList.value = data
    } finally {
      loading.value = false
    }
  }

  async function fetchMovements(filters?: MovementFilters): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<InventoryMovement[]>('/inventory/movements', { params: filters })
      movements.value = data
    } finally {
      loading.value = false
    }
  }

  async function createMovement(payload: CreateMovementPayload): Promise<InventoryMovement> {
    loading.value = true
    try {
      const { data } = await api.post<InventoryMovement>('/inventory/movement', payload)
      movements.value.unshift(data)
      return data
    } finally {
      loading.value = false
    }
  }

  return {
    stockList,
    movements,
    loading,
    fetchStock,
    fetchMovements,
    createMovement,
  }
})
