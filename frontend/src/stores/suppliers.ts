import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'

export interface Supplier {
  id: string
  name: string
  contactName?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  paymentTerms?: string | null
  rubro?: string | null
}

export interface SupplierHistory {
  id: string
  status: string
  total: number
  createdAt?: string
}

export interface SupplierFilters {
  name?: string
  rubro?: string
}

export const useSuppliersStore = defineStore('suppliers', () => {
  const suppliers = ref<Supplier[]>([])
  const currentSupplier = ref<Supplier | null>(null)
  const supplierHistory = ref<SupplierHistory[]>([])
  const loading = ref(false)

  async function fetchSuppliers(filters?: SupplierFilters): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<Supplier[]>('/suppliers', { params: filters })
      suppliers.value = data
    } finally {
      loading.value = false
    }
  }

  async function createSupplier(supplierData: Partial<Supplier>): Promise<Supplier> {
    loading.value = true
    try {
      const { data } = await api.post<Supplier>('/suppliers', supplierData)
      suppliers.value.unshift(data)
      return data
    } finally {
      loading.value = false
    }
  }

  async function updateSupplier(id: string, supplierData: Partial<Supplier>): Promise<Supplier> {
    loading.value = true
    try {
      const { data } = await api.put<Supplier>(`/suppliers/${id}`, supplierData)
      const index = suppliers.value.findIndex((supplier) => supplier.id === id)
      if (index !== -1) {
        suppliers.value[index] = data
      }
      if (currentSupplier.value?.id === id) {
        currentSupplier.value = data
      }
      return data
    } finally {
      loading.value = false
    }
  }

  async function deleteSupplier(id: string): Promise<void> {
    loading.value = true
    try {
      await api.delete(`/suppliers/${id}`)
      suppliers.value = suppliers.value.filter((supplier) => supplier.id !== id)
      if (currentSupplier.value?.id === id) {
        currentSupplier.value = null
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchSupplierHistory(id: string): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.get<SupplierHistory[]>(`/suppliers/${id}/history`)
      supplierHistory.value = data
    } finally {
      loading.value = false
    }
  }

  return {
    suppliers,
    currentSupplier,
    supplierHistory,
    loading,
    fetchSuppliers,
    createSupplier,
    updateSupplier,
    deleteSupplier,
    fetchSupplierHistory,
  }
})
