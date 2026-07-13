import { defineStore } from 'pinia'
import { getAdminInfo, adminLogout } from '@/api/admin'

export const useUserStore = defineStore('user', {
  state: () => ({
    userInfo: null
  }),

  getters: {
    isLoggedIn: (state) => !!state.userInfo
  },

  actions: {
    setUserInfo(info) {
      this.userInfo = info
    },

    async checkLoginStatus() {
      try {
        const info = await getAdminInfo()
        this.userInfo = info
      } catch (e) {
        this.clearUser()
      }
    },

    async logout() {
      try {
        await adminLogout()
      } catch (e) {
        // ignore logout error
      }
      this.clearUser()
    },

    clearUser() {
      this.userInfo = null
    }
  }
})
