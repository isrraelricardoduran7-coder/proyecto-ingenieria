<template>
  <AppLayout>
    <v-row>
      <v-col cols="12" md="3">
        <v-card class="metric-card pa-4">
          <div class="muted text-body-2">Productos</div>
          <div class="text-h4 mt-2">{{ stock.stockList.length }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card class="metric-card pa-4">
          <div class="muted text-body-2">Stock bajo</div>
          <div class="text-h4 mt-2 text-orange">{{ lowStock.length }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card class="metric-card pa-4">
          <div class="muted text-body-2">Ordenes pendientes</div>
          <div class="text-h4 mt-2">{{ pendingPurchases.length }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card class="metric-card pa-4">
          <div class="muted text-body-2">Compras del periodo</div>
          <div class="text-h4 mt-2">{{ formatMoney(totalPurchases) }}</div>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col cols="12" lg="7">
        <v-card class="panel-card pa-4">
          <div class="d-flex align-center justify-space-between mb-3">
            <h2 class="text-h6">Compras recientes</h2>
            <v-btn to="/purchases" variant="text" color="teal" prepend-icon="mdi-arrow-right">Ver compras</v-btn>
          </div>
          <v-table class="table-surface">
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>Estado</th>
                <th>Total</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="purchase in recentPurchases" :key="purchase.id">
                <td>{{ purchase.supplier?.name ?? 'Sin proveedor' }}</td>
                <td><v-chip size="small" :color="statusColor(purchase.status)" variant="tonal">{{ purchase.status }}</v-chip></td>
                <td>{{ formatMoney(purchase.total) }}</td>
                <td>{{ formatDate(purchase.createdAt) }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card class="panel-card pa-4">
          <div class="d-flex align-center justify-space-between mb-3">
            <h2 class="text-h6">Alertas de reorden</h2>
            <v-btn to="/inventory" variant="text" color="teal" prepend-icon="mdi-arrow-right">Inventario</v-btn>
          </div>
          <v-list bg-color="transparent">
            <v-list-item v-for="item in lowStock" :key="item.id" :title="item.name" :subtitle="`${item.quantity} ${item.unit} disponibles`">
              <template #append>
                <v-chip color="orange" size="small" variant="tonal">Min {{ item.reorderPoint }}</v-chip>
              </template>
            </v-list-item>
            <v-list-item v-if="!lowStock.length" title="Sin alertas activas" subtitle="El inventario esta saludable." />
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useInventoryStore } from '../stores/inventory'
import { usePurchasesStore } from '../stores/purchases'
import type { PurchaseStatus } from '../stores/purchases'

const stock = useInventoryStore()
const purchases = usePurchasesStore()

const lowStock = computed(() => stock.stockList.filter((item) => item.alert))
const pendingPurchases = computed(() => purchases.purchases.filter((purchase) => purchase.status === 'PENDING'))
const recentPurchases = computed(() => purchases.purchases.slice(0, 8))
const totalPurchases = computed(() => purchases.purchases.reduce((sum, purchase) => sum + purchase.total, 0))

onMounted(async () => {
  await Promise.all([stock.fetchStock(), purchases.fetchPurchases()])
})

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
