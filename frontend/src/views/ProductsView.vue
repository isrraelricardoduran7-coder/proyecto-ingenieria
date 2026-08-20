<template>
  <AppLayout>
    <div class="d-flex flex-column flex-md-row align-md-center justify-space-between ga-3 mb-5">
      <div>
        <div class="text-overline text-teal-accent-3">Catalogo</div>
        <h1 class="text-h4">Productos</h1>
      </div>
      <v-btn v-if="auth.isAdmin" color="primary" prepend-icon="mdi-plus" @click="openCreate">
        Nuevo producto
      </v-btn>
    </div>

    <v-card class="panel-card pa-4 mb-4">
      <v-row>
        <v-col cols="12" md="4">
          <v-text-field v-model="filters.name" label="Buscar por nombre" clearable @keyup.enter="load" />
        </v-col>
        <v-col cols="12" md="3">
          <v-text-field v-model="filters.sku" label="SKU" clearable @keyup.enter="load" />
        </v-col>
        <v-col cols="12" md="3">
          <v-select
            v-model="filters.categoryId"
            :items="products.categories"
            item-title="name"
            item-value="id"
            label="Categoria"
            clearable
          />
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
            <th>SKU</th>
            <th>Producto</th>
            <th>Categoria</th>
            <th>Unidad</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Reorden</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in products.products" :key="product.id">
            <td class="mono">{{ product.sku }}</td>
            <td>
              <div class="font-weight-medium">{{ product.name }}</div>
              <div class="text-caption muted">{{ product.description }}</div>
            </td>
            <td>{{ product.category?.name ?? '-' }}</td>
            <td>{{ product.unit }}</td>
            <td>{{ formatMoney(product.unitPrice) }}</td>
            <td>
              <v-chip :color="stockColor(product)" size="small" variant="tonal">
                {{ product.stock?.quantity ?? 0 }} fisico / {{ product.stock?.reservedQuantity ?? 0 }} reservado
              </v-chip>
            </td>
            <td>{{ product.reorderPoint }}</td>
            <td class="text-right">
              <v-btn v-if="auth.isAdmin" icon="mdi-pencil" size="small" variant="text" @click="openEdit(product)" />
              <v-btn v-if="auth.isAdmin" icon="mdi-delete" size="small" variant="text" color="error" @click="remove(product.id)" />
            </td>
          </tr>
          <tr v-if="!products.products.length">
            <td colspan="8" class="text-center muted py-8">No hay productos para mostrar.</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="720">
      <v-card class="pa-4">
        <v-card-title>{{ editingId ? 'Editar producto' : 'Nuevo producto' }}</v-card-title>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field v-model="form.sku" label="SKU" />
            </v-col>
            <v-col cols="12" md="8">
              <v-text-field v-model="form.name" label="Nombre" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.description" label="Descripcion" rows="2" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="form.categoryId" :items="products.categories" item-title="name" item-value="id" label="Categoria" />
            </v-col>
            <v-col cols="12" md="3">
              <v-text-field v-model.number="form.unitPrice" label="Precio" type="number" min="0" />
            </v-col>
            <v-col cols="12" md="3">
              <v-text-field v-model="form.unit" label="Unidad" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.reorderPoint" label="Punto reorden" type="number" min="0" />
            </v-col>
            <v-col cols="12" md="8">
              <v-text-field v-model="form.imageUrl" label="URL imagen" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="products.loading" @click="save">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useAuthStore } from '../stores/auth'
import { useProductsStore } from '../stores/products'
import type { Product, ProductPayload } from '../stores/products'

const auth = useAuthStore()
const products = useProductsStore()
const dialog = ref(false)
const editingId = ref<string | null>(null)
const error = ref('')
const filters = reactive({ name: '', sku: '', categoryId: '' })
const form = reactive<ProductPayload>(emptyForm())

onMounted(async () => {
  await Promise.all([products.fetchCategories(), products.fetchProducts()])
})

function emptyForm(): ProductPayload {
  return {
    sku: '',
    name: '',
    description: '',
    unitPrice: 0,
    unit: 'Unidad',
    categoryId: '',
    reorderPoint: 0,
    imageUrl: '',
  }
}

function assignForm(values: ProductPayload) {
  Object.assign(form, values)
}

function openCreate() {
  editingId.value = null
  error.value = ''
  assignForm({ ...emptyForm(), categoryId: products.categories[0]?.id ?? '' })
  dialog.value = true
}

function openEdit(product: Product) {
  editingId.value = product.id
  error.value = ''
  assignForm({
    sku: product.sku,
    name: product.name,
    description: product.description ?? '',
    unitPrice: product.unitPrice,
    unit: product.unit,
    categoryId: product.categoryId,
    reorderPoint: product.reorderPoint,
    imageUrl: product.imageUrl ?? '',
  })
  dialog.value = true
}

async function load() {
  await products.fetchProducts({
    name: filters.name || undefined,
    sku: filters.sku || undefined,
    categoryId: filters.categoryId || undefined,
  })
}

async function save() {
  error.value = ''
  try {
    if (editingId.value) {
      await products.updateProduct(editingId.value, form)
    } else {
      await products.createProduct(form)
    }
    dialog.value = false
    await load()
  } catch {
    error.value = 'No se pudo guardar. Revisa los campos y permisos de administrador.'
  }
}

async function remove(id: string) {
  await products.deleteProduct(id)
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(value)
}

function stockColor(product: Product) {
  const quantity = product.stock?.quantity ?? 0
  return quantity <= product.reorderPoint ? 'orange' : 'success'
}
</script>
