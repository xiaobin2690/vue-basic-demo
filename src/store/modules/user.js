import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref({
    id: '1',
    username: localStorage.getItem('username') || '',
    email: localStorage.getItem('email') || '',
    avatar: ''
  })

  const isLoggedIn = computed(() => !!token.value)

  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('username', info.username || '')
    localStorage.setItem('email', info.email || '')
  }

  const userLogin = async (loginData) => {
    try {
      // 模拟登录验证
      if (loginData.username && loginData.password.length >= 6) {
        const mockToken = 'mock-jwt-token-' + Date.now()
        const mockUser = {
          id: '1',
          username: loginData.username,
          email: loginData.username + '@example.com',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${loginData.username}`
        }
        setToken(mockToken)
        setUserInfo(mockUser)
        message.success('登录成功')
        return true
      } else {
        message.error('用户名或密码错误')
        return false
      }
    } catch (error) {
      message.error(error.message || '登录失败')
      return false
    }
  }

  const userRegister = async (registerData) => {
    try {
      // 模拟注册
      if (registerData.username && registerData.email && registerData.password) {
        message.success('注册成功，请登录')
        return true
      } else {
        message.error('请填写完整信息')
        return false
      }
    } catch (error) {
      message.error(error.message || '注册失败')
      return false
    }
  }

  const fetchUserInfo = async () => {
    try {
      // 模拟获取用户信息
      return userInfo.value
    } catch (error) {
      message.error('获取用户信息失败')
      return null
    }
  }

  const logout = () => {
    token.value = ''
    userInfo.value = {
      id: '',
      username: '',
      email: '',
      avatar: ''
    }
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('email')
    message.success('已退出登录')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    userLogin,
    userRegister,
    fetchUserInfo,
    logout
  }
})