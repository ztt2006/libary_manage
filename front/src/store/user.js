import { defineStore } from 'pinia'
import { login as loginApi, getProfile } from '@/api/auth'
import router from '@/router'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: JSON.parse(localStorage.getItem('user') || 'null')
  }),
  
  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'ADMIN',
    isLibrarian: (state) => state.user?.role === 'LIBRARIAN' || state.user?.role === 'ADMIN',
    isReader: (state) => state.user?.role === 'READER'
  },
  
  actions: {
    async login(credentials) {
      try {
        const data = await loginApi(credentials)
        this.token = data.token
        this.user = data.user
        
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        
        return data
      } catch (error) {
        throw error
      }
    },
    
    async fetchUserInfo() {
      try {
        const user = await getProfile()
        this.user = user
        localStorage.setItem('user', JSON.stringify(user))
        return user
      } catch (error) {
        this.logout()
        throw error
      }
    },
    
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
    }
  }
})
