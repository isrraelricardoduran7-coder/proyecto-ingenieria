<template>
  <v-layout class="page-shell">
    <v-navigation-drawer v-model="drawer" :temporary="mobile" width="288" class="app-drawer">
      <div class="pa-5">
        <div class="d-flex align-center ga-3">
          <v-avatar color="primary" rounded="lg">
            <v-icon icon="mdi-clipboard-list-outline" />
          </v-avatar>
          <div>
            <div class="text-overline text-teal-accent-3">Compras MVP</div>
            <h1 class="text-h6 mt-0 mb-0">Material de escritorio</h1>
          </div>
        </div>
      </div>

      <v-divider />

      <v-list nav density="comfortable" class="pa-3">
        <v-list-item
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          rounded="md"
        />
      </v-list>
    </v-navigation-drawer>

    <v-app-bar flat color="rgba(11, 17, 32, 0.88)">
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-toolbar-title>{{ title }}</v-toolbar-title>
      <v-spacer />
      <div class="d-none d-sm-flex align-center ga-3 mr-3">
        <v-chip size="small" color="teal" variant="tonal">{{ roleLabel }}</v-chip>
        <span class="text-body-2">{{ auth.userName }}</span>
      </div>
      <v-btn icon="mdi-logout" variant="text" @click="auth.logout" />
    </v-app-bar>

    <v-main>
      <div class="content-wrap">
        <slot />
      </div>
    </v-main>
  </v-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const auth = useAuthStore()
const { mobile } = useDisplay()
const drawer = ref(true)

const navItems = [
  { title: 'Panel', to: '/dashboard', icon: 'mdi-view-dashboard-outline' },
  { title: 'Productos', to: '/products', icon: 'mdi-package-variant-closed' },
  { title: 'Proveedores', to: '/suppliers', icon: 'mdi-truck-outline' },
  { title: 'Compras', to: '/purchases', icon: 'mdi-cart-outline' },
  { title: 'Inventario', to: '/inventory', icon: 'mdi-warehouse' },
  { title: 'Reportes', to: '/reports', icon: 'mdi-file-chart-outline' },
]

const title = computed(() => String(route.name ?? 'Sistema de compras'))
const roleLabel = computed(() => (auth.user?.role === 'ADMIN' ? 'Administrador' : 'Operador'))
</script>

<style scoped>
.app-drawer {
  border-right: 1px solid rgba(148, 163, 184, 0.18);
  background:
    radial-gradient(circle at top, rgba(14, 165, 233, 0.18), transparent 18rem),
    rgba(11, 17, 32, 0.96);
}
</style>
