<template>
  <v-main class="page-shell">
    <v-container class="min-vh-100 d-flex align-center" fluid>
      <v-row class="justify-center align-center">
        <v-col cols="12" md="5" lg="4">
          <v-card class="panel-card pa-6">
            <div class="text-overline text-teal-accent-3 mb-2">Sistema de compras</div>
            <h1 class="text-h4 mb-2">Ingreso operativo</h1>
            <p class="muted mb-6">Control de proveedores, compras, inventario y reportes.</p>

            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

            <v-form @submit.prevent="submit">
              <v-text-field v-model="email" label="Correo" prepend-inner-icon="mdi-email-outline" />
              <v-text-field
                v-model="password"
                label="Contraseña"
                prepend-inner-icon="mdi-lock-outline"
                type="password"
              />
              <v-btn
                block
                color="primary"
                size="large"
                type="submit"
                :loading="auth.loading"
                prepend-icon="mdi-login"
              >
                Entrar
              </v-btn>
            </v-form>

            <v-divider class="my-5" />
            <div class="text-caption muted">
              Acceso de prueba: <span class="mono">admin@compras.com</span> / <span class="mono">password123</span>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="5" class="d-none d-md-block">
          <v-img src="/src/assets/hero.png" max-height="520" contain />
        </v-col>
      </v-row>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const email = ref('admin@compras.com')
const password = ref('password123')
const error = ref('')

async function submit() {
  error.value = ''
  try {
    await auth.login(email.value, password.value)
    router.push('/dashboard')
  } catch {
    error.value = 'Credenciales inválidas o backend no disponible.'
  }
}
</script>
