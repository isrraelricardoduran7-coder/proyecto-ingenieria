<template>
  <AppLayout>
    <div class="d-flex flex-column flex-md-row align-md-center justify-space-between ga-3 mb-5">
      <div>
        <div class="text-overline text-teal-accent-3">Ordenes</div>
        <h1 class="text-h4">Compras</h1>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="dialog = true">
        Nueva compra
      </v-btn>
    </div>

    <v-card class="panel-card pa-4 mb-4">
      <v-row>
        <v-col cols="12" md="4">
          <v-select
            v-model="filters.supplierId"
            :items="suppliers.suppliers"
            item-title="name"
            item-value="id"
            label="Proveedor"
            clearable
          />
        </v-col>
        <v-col cols="12" md="3">
          <v-select v-model="filters.status" :items="statusOptions" label="Estado" clearable />
        </v-col>
        <v-col cols="12" md="2">
          <v-text-field v-model="filters.startDate" label="Desde" type="date" />
        </v-col>
        <v-col cols="12" md="2">
          <v-text-field v-model="filters.endDate" label="Hasta" type="date" />
        </v-col>
        <v-col cols="12" md="1" class="d-flex align-center">
          <v-btn block color="teal" icon="mdi-magnify" @click="loadPurchases" />
        </v-col>
      </v-row>
    </v-card>

    <v-card class="panel-card pa-4">
      <v-table class="table-surface">
        <thead>
          <tr>
            <th>Orden</th>
            <th>Proveedor</th>
            <th>Estado</th>
            <th>Items</th>
            <th>Total</th>
            <th>Fecha</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="purchase in purchases.purchases" :key="purchase.id">
            <td class="mono">{{ purchase.id.slice(0, 8) }}</td>
            <td>{{ purchase.supplier?.name ?? '-' }}</td>
            <td><v-chip size="small" :color="statusColor(purchase.status)" variant="tonal">{{ purchase.status }}</v-chip></td>
            <td>{{ purchase.items.length }}</td>
            <td>{{ formatMoney(purchase.total) }}</td>
            <td>{{ formatDate(purchase.createdAt) }}</td>
            <td class="text-right">
              <v-btn icon="mdi-eye" size="small" variant="text" @click="openDetails(purchase.id)" />
              <v-btn
                v-if="purchase.status === 'PENDING'"
                icon="mdi-check"
                size="small"
                variant="text"
                color="info"
                @click="changeStatus(purchase.id, 'APPROVED')"
              />
              <v-btn
                v-if="purchase.status === 'PENDING' || purchase.status === 'APPROVED'"
                icon="mdi-package-down"
                size="small"
                variant="text"
                color="success"
                @click="changeStatus(purchase.id, 'RECEIVED')"
              />
              <v-btn
                v-if="purchase.status === 'PENDING' || purchase.status === 'APPROVED'"
                icon="mdi-cancel"
                size="small"
                variant="text"
                color="error"
                @click="changeStatus(purchase.id, 'CANCELLED')"
              />
            </td>
          </tr>
          <tr v-if="!purchases.purchases.length">
            <td colspan="7" class="text-center muted py-8">No hay ordenes de compra.</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="860">
      <v-card class="pa-4">
        <v-card-title>Nueva orden de compra</v-card-title>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-select
            v-model="selectedSupplierId"
            :items="suppliers.suppliers"
            item-title="name"
            item-value="id"
            label="Proveedor"
            class="mb-3"
          />
          <v-row>
            <v-col cols="12" md="5">
              <v-select
                v-model="draft.productId"
                :items="productOptions"
                item-title="title"
                item-value="id"
                label="Producto"
              />
            </v-col>
            <v-col cols="6" md="2">
              <v-text-field v-model.number="draft.qty" label="Cantidad" type="number" min="1" />
            </v-col>
            <v-col cols="6" md="2">
              <v-text-field v-model.number="draft.unitPrice" label="Precio" type="number" min="0" />
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <v-btn block color="teal" prepend-icon="mdi-plus" @click="addItem">Agregar</v-btn>
            </v-col>
          </v-row>

          <v-table class="table-surface mt-4">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in draftItems" :key="`${item.productId}-${index}`">
                <td>{{ productName(item.productId) }}</td>
                <td>{{ item.qty }}</td>
                <td>{{ formatMoney(item.unitPrice) }}</td>
                <td>{{ formatMoney(item.qty * item.unitPrice) }}</td>
                <td class="text-right">
                  <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="draftItems.splice(index, 1)" />
                </td>
              </tr>
            </tbody>
          </v-table>
          <div class="text-right text-h6 mt-4">Total: {{ formatMoney(draftTotal) }}</div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="purchases.loading" @click="createPurchase">Crear orden</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="detailsDialog" max-width="820">
      <v-card class="pa-4">
        <v-card-title>Detalle de orden {{ purchases.currentPurchase?.id.slice(0, 8) }}</v-card-title>
        <v-card-text>
          <div class="d-flex flex-wrap ga-2 mb-4">
            <v-chip variant="tonal" color="teal">{{ purchases.currentPurchase?.supplier?.name }}</v-chip>
            <v-chip variant="tonal" :color="statusColor(purchases.currentPurchase?.status ?? 'PENDING')">
              {{ purchases.currentPurchase?.status }}
            </v-chip>
            <v-chip variant="tonal">{{ formatMoney(purchases.currentPurchase?.total ?? 0) }}</v-chip>
          </div>
          <v-table class="table-surface">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in purchases.currentPurchase?.items ?? []" :key="item.id ?? item.productId">
                <td class="mono">{{ item.product?.sku }}</td>
                <td>{{ item.product?.name }}</td>
                <td>{{ item.qty }}</td>
                <td>{{ formatMoney(item.unitPrice) }}</td>
                <td>{{ formatMoney(item.lineTotal ?? item.qty * item.unitPrice) }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useProductsStore } from '../stores/products'
import { usePurchasesStore } from '../stores/purchases'
import { useSuppliersStore } from '../stores/suppliers'
import type { PurchaseStatus } from '../stores/purchases'

interface DraftItem {
  productId: string
  qty: number
  unitPrice: number
}

const products = useProductsStore()
const suppliers = useSuppliersStore()
const purchases = usePurchasesStore()
const dialog = ref(false)
const detailsDialog = ref(false)
const error = ref('')
const selectedSupplierId = ref('')
const filters = reactive<{ supplierId: string; status: PurchaseStatus | null; startDate: string; endDate: string }>({
  supplierId: '',
  status: null,
  startDate: '',
  endDate: '',
})
const draft = reactive<DraftItem>({ productId: '', qty: 1, unitPrice: 0 })
const draftItems = ref<DraftItem[]>([])
const statusOptions: PurchaseStatus[] = ['PENDING', 'APPROVED', 'RECEIVED', 'CANCELLED']

const productOptions = computed(() =>
  products.products.map((product) => ({
    id: product.id,
    title: `${product.sku} - ${product.name}`,
  })),
)

const draftTotal = computed(() => draftItems.value.reduce((sum, item) => sum + item.qty * item.unitPrice, 0))

onMounted(async () => {
  await Promise.all([products.fetchProducts(), suppliers.fetchSuppliers(), purchases.fetchPurchases()])
})

async function loadPurchases() {
  await purchases.fetchPurchases({
    supplierId: filters.supplierId || undefined,
    status: filters.status || undefined,
    startDate: filters.startDate || undefined,
    endDate: filters.endDate || undefined,
  })
}

function addItem() {
  const product = products.products.find((item) => item.id === draft.productId)
  if (!product || draft.qty < 1) {
    return
  }
  draftItems.value.push({
    productId: draft.productId,
    qty: Number(draft.qty),
    unitPrice: Number(draft.unitPrice || product.unitPrice),
  })
  draft.productId = ''
  draft.qty = 1
  draft.unitPrice = 0
}

async function createPurchase() {
  error.value = ''
  if (!selectedSupplierId.value || !draftItems.value.length) {
    error.value = 'Selecciona proveedor y agrega al menos un producto.'
    return
  }
  try {
    await purchases.createPurchase({
      supplierId: selectedSupplierId.value,
      items: draftItems.value,
    })
    selectedSupplierId.value = ''
    draftItems.value = []
    dialog.value = false
    await loadPurchases()
  } catch {
    error.value = 'No se pudo crear la orden.'
  }
}

async function openDetails(id: string) {
  await purchases.fetchPurchase(id)
  detailsDialog.value = true
}

async function changeStatus(id: string, status: PurchaseStatus) {
  await purchases.updateStatus(id, status)
  await loadPurchases()
}

function productName(id: string) {
  return products.products.find((product) => product.id === id)?.name ?? '-'
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(value)
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString('es-BO') : '-'
}

function statusColor(status: PurchaseStatus) {
  return {
    PENDING: 'orange',
    APPROVED: 'info',
    RECEIVED: 'success',
    CANCELLED: 'error',
  }[status]
}
</script>
