import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from 'firebase/auth'
import { signIn, signUp, signOut as authSignOut, watchAuth } from '@/services/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isReady = ref(false)
  const isSubmitting = ref(false)
  const error = ref<string | null>(null)

  const isLoggedIn = computed(() => !!user.value)

  const displayName = computed(() => {
    return user.value?.displayName || user.value?.email || ''
  })

  async function login(email: string, password: string) {
    isSubmitting.value = true
    error.value = null
    try {
      const u = await signIn(email, password)
      user.value = u
      return u
    } catch (e: unknown) {
      error.value = mapAuthError(e)
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  async function register(email: string, password: string) {
    isSubmitting.value = true
    error.value = null
    try {
      const u = await signUp(email, password)
      user.value = u
      return u
    } catch (e: unknown) {
      error.value = mapAuthError(e)
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  async function logout() {
    await authSignOut()
    user.value = null
  }

  watchAuth((u) => {
    user.value = u
    isReady.value = true
  })

  return {
    user,
    isReady,
    isSubmitting,
    error,
    isLoggedIn,
    displayName,
    login,
    register,
    logout,
  }
})

function mapAuthError(e: unknown): string {
  if (typeof e === 'object' && e !== null && 'code' in e) {
    const code = (e as { code: string }).code
    switch (code) {
      case 'auth/invalid-email':         return '邮箱格式不正确'
      case 'auth/user-not-found':        return '该邮箱尚未注册'
      case 'auth/wrong-password':        return '密码错误'
      case 'auth/invalid-credential':    return '邮箱或密码错误'
      case 'auth/user-disabled':         return '账号已被禁用'
      case 'auth/email-already-in-use':  return '该邮箱已注册'
      case 'auth/weak-password':         return '密码强度不够（至少 6 位）'
      case 'auth/too-many-requests':     return '尝试次数过多，请稍后再试'
      case 'auth/network-request-failed':return '网络异常，请检查连接'
      default:                           return `登录失败（${code}）`
    }
  }
  return e instanceof Error ? e.message : '登录失败'
}