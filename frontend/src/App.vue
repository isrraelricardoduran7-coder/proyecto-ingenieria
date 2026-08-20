<template>
  <v-app>
    <router-view />
  </v-app>
</template>

<script setup lang="ts">
import { onBeforeMount } from 'vue'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()

onBeforeMount(() => {
  auth.initAuth()
})
</script>
