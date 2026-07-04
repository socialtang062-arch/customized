import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { auth, watchAuth } from '@/services/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Index',
    component: () => import('@/pages/index/IndexPage.vue'),
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/login/LoginPage.vue'),
    meta: { public: true },
  },
  // Food/Zodiac theme select (道具选择)
  {
    path: '/theme-select',
    name: 'ThemeSelect',
    component: () => import('@/pages/theme-select/ThemeSelectPage.vue'),
  },
  // Pet/Portrait upload
  {
    path: '/upload',
    name: 'Upload',
    component: () => import('@/pages/upload/UploadPage.vue'),
  },
  // Elements & style (宠物/人像)
  {
    path: '/elements-style',
    name: 'ElementsStyle',
    component: () => import('@/pages/elements-style/ElementsStylePage.vue'),
  },
  // Style select (风格技能)
  {
    path: '/style-select',
    name: 'StyleSelect',
    component: () => import('@/pages/style-select/StyleSelectPage.vue'),
  },
  // Generating
  {
    path: '/generating',
    name: 'Generating',
    component: () => import('@/pages/generating/GeneratingPage.vue'),
  },
  // Result (图案卡)
  {
    path: '/result',
    name: 'Result',
    component: () => import('@/pages/result/ResultPage.vue'),
  },
  // Clothing select
  {
    path: '/clothing',
    name: 'Clothing',
    component: () => import('@/pages/clothing/ClothingPage.vue'),
  },
  // Preview editor
  {
    path: '/preview',
    name: 'Preview',
    component: () => import('@/pages/preview/PreviewPage.vue'),
  },
  // Confirm
  {
    path: '/confirm',
    name: 'Confirm',
    component: () => import('@/pages/confirm/ConfirmPage.vue'),
  },
  // Success
  {
    path: '/success',
    name: 'Success',
    component: () => import('@/pages/success/SuccessPage.vue'),
  },
  // Orders list
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('@/pages/orders/OrdersPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (to.meta.public) return true
  // 等待 firebase auth 状态就绪（首次冷启动时 currentUser 可能是 null，但 token 其实存在）
  const currentUser = await new Promise<typeof auth.currentUser>((resolve) => {
    if (auth.currentUser) {
      resolve(auth.currentUser)
      return
    }
    const unsub = watchAuth((user) => {
      unsub()
      resolve(user)
    })
    // 兜底超时，避免 watcher 永远不触发导致页面卡死
    setTimeout(() => {
      unsub()
      resolve(auth.currentUser)
    }, 2000)
  })
  if (!currentUser) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
  return true
})

export default router