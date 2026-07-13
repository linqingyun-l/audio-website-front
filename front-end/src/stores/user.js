import { defineStore } from 'pinia'
import { getUserInfo, userLogout } from '@/api/user'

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
        const info = await getUserInfo()
        this.userInfo = info
      } catch (e) {
        this.clearUser()
      }
    },

    async logout() {
      try {
        await userLogout()
      } catch (e) {
        // 忽略登出错误
      }
      this.clearUser()
    },

    clearUser() {
      this.userInfo = null
    }
  }
})