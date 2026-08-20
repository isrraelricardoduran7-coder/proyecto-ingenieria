<template>
  <AppLayout>
    <div class="mb-5">
      <div class="text-overline text-teal-accent-3">Exportaciones server-side</div>
      <h1 class="text-h4">Reportes</h1>
    </div>

    <v-row>
      <v-col cols="12" lg="4">
        <v-card class="panel-card pa-4 h-100">
          <h2 class="text-h6 mb-4">Inventario</h2>
          <p class="muted mb-5">Stock actual, valorizacion y productos bajo punto de reorden.</p>
          <div class="d-flex ga-2">
            <v-btn color="primary" prepend-icon="mdi-file-pdf-box" @click="download('/reports/stock/pdf', 'reporte-stock.pdf')">
              PDF
            </v-btn>
            <v-btn color="teal" prepend-icon="mdi-file-excel" @click="download('/reports/stock/excel', 'reporte-stock.xlsx')">
              Excel
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="panel-card pa-4 h-100">
          <h2 class="text-h6 mb-4">Compras por periodo</h2>
          <v-select
            v-model="filters.supplierId"
            :items="suppliers.suppliers"
            item-title="name"
            item-value="id"
            label="Proveedor"
            clearable
          />
          <v-row>
            <v-col cols="6">
              <v-text-field v-model="filters.startDate" label="Desde" type="date" />
            </v-col>
            <v-col cols="6">
              <v-text-field v-model="filters.endDate" label="Hasta" type="date" />
            </v-col>
          </v-row>
          <div class="d-flex ga-2">
            <v-btn color="primary" prepend-icon="mdi-file-pdf-box" @click="downloadPurchases('pdf')">PDF</v-btn>
            <v-btn color="teal" prepend-icon="mdi-file-excel" @click="downloadPurchases('excel')">Excel</v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="panel-card pa-4 h-100">
          <h2 class="text-h6 mb-4">Orden de compra</h2>
          <v-select
            v-model="selectedPurchaseId"
            :items="purchaseOptions"
            item-title="title"
            item-value="id"
            label="Orden"
          />
          <div class="d-flex ga-2 mt-2">
            <v-btn
              color="primary"
              prepend-icon="mdi-file-pdf-box"
              :disabled="!selectedPurchaseId"
              @click="downloadOrder('pdf')"
            >
              PDF
            </v-btn>
            <v-btn
              color="teal"
              prepend-icon="mdi-file-excel"
              :disabled="!selectedPurchaseId"
              @click="downloadOrder('excel')"
            >
              Excel
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import api from '../services/api'
import { usePurchasesStore } from '../stores/purchases'
import { useSuppliersStore } from '../stores/suppliers'

const suppliers = useSuppliersStore()
const purchases = usePurchasesStore()
const selectedPurchaseId = ref('')
const filters = reactive({ supplierId: '', startDate: '', endDate: '' })

const purchaseOptions = computed(() =>
  purchases.purchases.map((purchase) => ({
    id: purchase.id,
    title: `${purchase.id.slice(0, 8)} - ${purchase.supplier?.name ?? 'Sin proveedor'} - ${formatMoney(purchase.total)}`,
  })),
)

onMounted(async () => {
  await Promise.all([suppliers.fetchSuppliers(), purchases.fetchPurchases()])
})

async function download(path: string, filename: string) {
  const { data } = await api.get<Blob>(path, { responseType: 'blob' })
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function downloadPurchases(format: 'pdf' | 'excel') {
  const params = new URLSearchParams()
  if (filters.supplierId) params.set('supplierId', filters.supplierId)
  if (filters.startDate) params.set('startDate', filters.startDate)
  if (filters.endDate) params.set('endDate', filters.endDate)
  const query = params.toString()
  const extension = format === 'pdf' ? 'pdf' : 'xlsx'
  return download(`/reports/purchases/${format}${query ? `?${query}` : ''}`, `reporte-compras.${extension}`)
}

function downloadOrder(format: 'pdf' | 'excel') {
  if (!selectedPurchaseId.value) {
    return
  }
  const extension = format === 'pdf' ? 'pdf' : 'xlsx'
  return download(`/reports/purchase-order/${selectedPurchaseId.value}/${format}`, `orden-compra.${extension}`)
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(value)
}
</script>
