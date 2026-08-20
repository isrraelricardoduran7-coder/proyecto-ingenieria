<template>
  <AppLayout>
    <div class="d-flex flex-column flex-md-row align-md-center justify-space-between ga-3 mb-5">
      <div>
        <div class="text-overline text-teal-accent-3">Stock en tiempo real</div>
        <h1 class="text-h4">Inventario</h1>
      </div>
      <v-btn v-if="auth.isAdmin" color="primary" prepend-icon="mdi-swap-horizontal" @click="dialog = true">
        Movimiento manual
      </v-btn>
    </div>

    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-card class="metric-card pa-4">
          <div class="muted">Valor inventario</div>
          <div class="text-h5 mt-2">{{ formatMoney(inventoryValue) }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card class="metric-card pa-4">
          <div class="muted">Unidades fisicas</div>
          <div class="text-h5 mt-2">{{ totalPhysical }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card class="metric-card pa-4">
          <div class="muted">Reservadas</div>
          <div class="text-h5 mt-2">{{ totalReserved }}</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="panel-card pa-4 mb-4">
      <v-table class="table-surface">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Producto</th>
            <th>Categoria</th>
            <th>Fisico</th>
            <th>Reservado</th>
            <th>Reorden</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in inventory.stockList" :key="item.id">
            <td class="mono">{{ item.sku }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.category }}</td>
            <td>{{ item.quantity }} {{ item.unit }}</td>
            <td>{{ item.reservedQuantity }}</td>
            <td>{{ item.reorderPoint }}</td>
            <td>
              <v-chip :color="item.alert ? 'orange' : 'success'" variant="tonal" size="small">
                {{ item.alert ? 'Reorden' : 'OK' }}
              </v-chip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-card class="panel-card pa-4">
      <div class="d-flex flex-column flex-md-row align-md-center justify-space-between ga-3 mb-4">
        <h2 class="text-h6">Movimientos</h2>
        <div class="d-flex ga-2">
          <v-select
            v-model="movementFilter"
            :items="inventory.stockList"
            item-title="name"
            item-value="id"
            label="Producto"
            clearable
            hide-details
            style="min-width: 260px"
          />
          <v-btn color="teal" icon="mdi-magnify" @click="loadMovements" />
        </div>
      </div>

      <v-table class="table-surface">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Producto</th>
            <th>Tipo</th>
            <th>Cantidad</th>
            <th>Referencia</th>
            <th>Usuario</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="movement in inventory.movements" :key="movement.id">
            <td>{{ formatDate(movement.createdAt) }}</td>
            <td>{{ movement.product?.name ?? movement.productId }}</td>
            <td><v-chip :color="movement.type === 'IN' ? 'success' : 'error'" size="small" variant="tonal">{{ movement.type }}</v-chip></td>
            <td>{{ movement.qty }} {{ movement.product?.unit }}</td>
            <td>{{ movement.referenceType }}</td>
            <td>{{ movement.createdBy ?? '-' }}</td>
          </tr>
          <tr v-if="!inventory.movements.length">
            <td colspan="6" class="text-center muted py-8">Sin movimientos registrados.</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="560">
      <v-card class="pa-4">
        <v-card-title>Movimiento manual</v-card-title>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-select v-model="form.productId" :items="inventory.stockList" item-title="name" item-value="id" label="Producto" />
          <v-select v-model="form.type" :items="['IN', 'OUT']" label="Tipo" />
          <v-text-field v-model.number="form.qty" label="Cantidad" type="number" min="1" />
          <v-text-field v-model="form.referenceType" label="Motivo" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="inventory.loading" @click="saveMovement">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useAuthStore } from '../stores/auth'
import { useInventoryStore } from '../stores/inventory'
import type { CreateMovementPayload } from '../stores/inventory'

const auth = useAuthStore()
const inventory = useInventoryStore()
const dialog = ref(false)
const error = ref('')
const movementFilter = ref('')
const form = reactive<CreateMovementPayload>({
  productId: '',
  qty: 1,
  type: 'OUT',
  referenceType: 'MANUAL_ADJUSTMENT',
})

const totalPhysical = computed(() => inventory.stockList.reduce((sum, item) => sum + item.quantity, 0))
const totalReserved = computed(() => inventory.stockList.reduce((sum, item) => sum + item.reservedQuantity, 0))
const inventoryValue = computed(() => inventory.stockList.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0))

onMounted(async () => {
  await Promise.all([inventory.fetchStock(), inventory.fetchMovements()])
})

async function loadMovements() {
  await inventory.fetchMovements({ productId: movementFilter.value || undefined })
}

async function saveMovement() {
  error.value = ''
  if (!form.productId || form.qty < 1) {
    error.value = 'Selecciona producto y cantidad valida.'
    return
  }
  try {
    await inventory.createMovement(form)
    await Promise.all([inventory.fetchStock(), loadMovements()])
    dialog.value = false
  } catch {
    error.value = 'No se pudo registrar el movimiento.'
  }
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(value)
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleString('es-BO') : '-'
}
</script>
