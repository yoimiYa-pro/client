import { defineStore } from 'pinia'

import { authApi } from '@/api'

const TOKEN_KEY = 'task-system-token'
const USER_KEY = 'task-system-user'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    userInfo: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
  }),
  getters: {
    isAdmin: (state) => state.userInfo?.role === 'admin',
    isManager: (state) => state.userInfo?.role === 'manager',
    isMember: (state) => state.userInfo?.role === 'member',
  },
  actions: {
    setSession(token, userInfo) {
      this.token = token
      this.userInfo = userInfo
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(userInfo))
    },
    async login(payload) {
      const result = await authApi.login(payload)
      this.setSession(result.token, result.userInfo)
      return result
    },
    async fetchProfile() {
      const result = await authApi.me()
      this.userInfo = result
      localStorage.setItem(USER_KEY, JSON.stringify(result))
      return result
    },
    logout() {
      this.token = ''
      this.userInfo = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
  },
})
