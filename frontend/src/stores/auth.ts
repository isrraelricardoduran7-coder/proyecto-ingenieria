import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'
import router from '../router'

export interface User {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'OPERATOR'
}

interface LoginResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'ADMIN')
  const userName = computed(() => user.value?.name ?? '')

  async function login(email: string, password: string): Promise<void> {
    loading.value = true
    try {
      const { data } = await api.post<LoginResponse>('/auth/login', { email, password })

      token.value = data.accessToken
      refreshToken.value = data.refreshToken
      user.value = data.user

      localStorage.setItem('token', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      localStorage.setItem('user', JSON.stringify(data.user))
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } catch {
      // Local logout still applies when the server token is already invalid.
    }

    token.value = null
    refreshToken.value = null
    user.value = null

    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')

    router.push('/login')
  }

  function initAuth(): void {
    const savedToken = localStorage.getItem('token')
    const savedRefreshToken = localStorage.getItem('refreshToken')
    const savedUser = localStorage.getItem('user')

    if (!savedToken || !savedUser) {
      return
    }

    token.value = savedToken
    refreshToken.value = savedRefreshToken
    try {
      user.value = JSON.parse(savedUser) as User
    } catch {
      user.value = null
    }
  }

  return {
    user,
    token,
    refreshToken,
    loading,
    isAuthenticated,
    isAdmin,
    userName,
    login,
    logout,
    initAuth,
  }
})
