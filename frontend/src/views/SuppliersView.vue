<template>
  <AppLayout>
    <div class="d-flex flex-column flex-md-row align-md-center justify-space-between ga-3 mb-5">
      <div>
        <div class="text-overline text-teal-accent-3">Abastecimiento</div>
        <h1 class="text-h4">Proveedores</h1>
      </div>
      <v-btn v-if="auth.isAdmin" color="primary" prepend-icon="mdi-plus" @click="openCreate">
        Nuevo proveedor
      </v-btn>
    </div>

    <v-card class="panel-card pa-4 mb-4">
      <v-row>
        <v-col cols="12" md="5">
          <v-text-field v-model="filters.name" label="Buscar proveedor" clearable @keyup.enter="load" />
        </v-col>
        <v-col cols="12" md="5">
          <v-text-field v-model="filters.rubro" label="Rubro" clearable @keyup.enter="load" />
        </v-col>
        <v-col cols="12" md="2" class="d-flex align-center">
          <v-btn block color="teal" prepend-icon="mdi-magnify" @click="load">Filtrar</v-btn>
        </v-col>
      </v-row>
    </v-card>

    <v-card class="panel-card pa-4">
      <v-table class="table-surface">
        <thead>
          <tr>
            <th>Proveedor</th>
            <th>Contacto</th>
            <th>Email</th>
            <th>Telefono</th>
            <th>Rubro</th>
            <th>Pago</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="supplier in suppliers.suppliers" :key="supplier.id">
            <td class="font-weight-medium">{{ supplier.name }}</td>
            <td>{{ supplier.contactName ?? '-' }}</td>
            <td>{{ supplier.email ?? '-' }}</td>
            <td>{{ supplier.phone ?? '-' }}</td>
            <td>{{ supplier.rubro ?? '-' }}</td>
            <td>{{ supplier.paymentTerms ?? '-' }}</td>
            <td class="text-right">
              <v-btn icon="mdi-history" size="small" variant="text" @click="showHistory(supplier)" />
              <v-btn v-if="auth.isAdmin" icon="mdi-pencil" size="small" variant="text" @click="openEdit(supplier)" />
              <v-btn v-if="auth.isAdmin" icon="mdi-delete" size="small" variant="text" color="error" @click="remove(supplier.id)" />
            </td>
          </tr>
          <tr v-if="!suppliers.suppliers.length">
            <td colspan="7" class="text-center muted py-8">No hay proveedores para mostrar.</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="720">
      <v-card class="pa-4">
        <v-card-title>{{ editingId ? 'Editar proveedor' : 'Nuevo proveedor' }}</v-card-title>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.name" label="Nombre" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.contactName" label="Contacto" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.email" label="Email" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.phone" label="Telefono" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.rubro" label="Rubro" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.paymentTerms" label="Condiciones de pago" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.address" label="Direccion" rows="2" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="suppliers.loading" @click="save">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="historyDialog" max-width="640">
      <v-card class="pa-4">
        <v-card-title>Historial de {{ selectedSupplier?.name }}</v-card-title>
        <v-card-text>
          <v-list bg-color="transparent">
            <v-list-item
              v-for="item in suppliers.supplierHistory"
              :key="item.id"
              :title="`${item.status} - ${formatMoney(item.total)}`"
              :subtitle="formatDate(item.createdAt)"
            />
            <v-list-item v-if="!suppliers.supplierHistory.length" title="Sin compras asociadas" />
          </v-list>
        </v-card-text>
      </v-card>
    </v-dialog>
  </AppLayout>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useAuthStore } from '../stores/auth'
import { useSuppliersStore } from '../stores/suppliers'
import type { Supplier } from '../stores/suppliers'

const auth = useAuthStore()
const suppliers = useSuppliersStore()
const dialog = ref(false)
const historyDialog = ref(false)
const editingId = ref<string | null>(null)
const selectedSupplier = ref<Supplier | null>(null)
const error = ref('')
const filters = reactive({ name: '', rubro: '' })
const form = reactive<Partial<Supplier>>(emptyForm())

onMounted(load)

function emptyForm(): Partial<Supplier> {
  return { name: '', contactName: '', email: '', phone: '', address: '', paymentTerms: '', rubro: '' }
}

function openCreate() {
  editingId.value = null
  error.value = ''
  Object.assign(form, emptyForm())
  dialog.value = true
}

function openEdit(supplier: Supplier) {
  editingId.value = supplier.id
  error.value = ''
  Object.assign(form, supplier)
  dialog.value = true
}

async function load() {
  await suppliers.fetchSuppliers({
    name: filters.name || undefined,
    rubro: filters.rubro || undefined,
  })
}

async function save() {
  error.value = ''
  try {
    if (editingId.value) {
      await suppliers.updateSupplier(editingId.value, form)
    } else {
      await suppliers.createSupplier(form)
    }
    dialog.value = false
    await load()
  } catch {
    error.value = 'No se pudo guardar. Revisa los datos y permisos.'
  }
}

async function remove(id: string) {
  await suppliers.deleteSupplier(id)
}

async function showHistory(supplier: Supplier) {
  selectedSupplier.value = supplier
  await suppliers.fetchSupplierHistory(supplier.id)
  historyDialog.value = true
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(value)
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString('es-BO') : '-'
}
</script>
