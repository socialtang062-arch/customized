import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { auth } from '@/services/auth'
import { firebaseApp } from '@/services/firebase'

export interface DesignOrder {
  id: string
  orderNumber: string
  flow: string
  theme: string
  style: string
  customText?: string
  size: string
  color: string
  colorName: string
  imageUrl: string
  emoji?: string
  highResImageUrl?: string
  patternX?: number
  patternY?: number
  patternSize?: number
  createdAt: Date
}

const db = getFirestore(firebaseApp)

function requireUid(): string {
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('未登录：请先登录后再操作订单')
  return uid
}

function ordersCollection(uid: string) {
  return collection(db, 'users', uid, 'orders')
}

function timestampToDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return value
  if (typeof value === 'string') return new Date(value)
  return new Date()
}

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<DesignOrder[]>([])
  const isLoading = ref(false)
  const isReady = ref(false)

  async function loadOrders() {
    const uid = auth.currentUser?.uid
    if (!uid) {
      orders.value = []
      isReady.value = true
      return
    }
    isLoading.value = true
    try {
      const q = query(ordersCollection(uid), orderBy('createdAt', 'desc'))
      const snap = await getDocs(q)
      orders.value = snap.docs.map(d => {
        const data = d.data()
        return {
          id: d.id,
          orderNumber: data.orderNumber ?? '',
          flow: data.flow ?? '',
          theme: data.theme ?? '',
          style: data.style ?? '',
          customText: data.customText ?? undefined,
          size: data.size ?? '',
          color: data.color ?? '',
          colorName: data.colorName ?? '',
          imageUrl: data.imageUrl ?? '',
          emoji: data.emoji ?? undefined,
          highResImageUrl: data.highResImageUrl ?? undefined,
          patternX: data.patternX ?? undefined,
          patternY: data.patternY ?? undefined,
          patternSize: data.patternSize ?? undefined,
          createdAt: timestampToDate(data.createdAt),
        } as DesignOrder
      })
    } catch (e) {
      console.error('[OrdersStore] loadOrders failed:', e)
      orders.value = []
    } finally {
      isLoading.value = false
      isReady.value = true
    }
  }

  async function addOrder(input: Omit<DesignOrder, 'id' | 'createdAt'>) {
    const uid = requireUid()
    const payload = {
      orderNumber: input.orderNumber,
      flow: input.flow,
      theme: input.theme,
      style: input.style,
      customText: input.customText ?? null,
      size: input.size,
      color: input.color,
      colorName: input.colorName,
      imageUrl: input.imageUrl,
      emoji: input.emoji ?? null,
      highResImageUrl: input.highResImageUrl ?? null,
      patternX: input.patternX ?? null,
      patternY: input.patternY ?? null,
      patternSize: input.patternSize ?? null,
      uid,
      createdAt: serverTimestamp(),
    }
    const ref = await addDoc(ordersCollection(uid), payload)
    await loadOrders()
    return ref.id
  }

  async function deleteOrder(id: string) {
    const uid = requireUid()
    await deleteDoc(doc(db, 'users', uid, 'orders', id))
    orders.value = orders.value.filter(o => o.id !== id)
  }

  function getOrderById(id: string) {
    return orders.value.find(o => o.id === id)
  }

  function getOrdersCount() {
    return orders.value.length
  }

  // 初次拉取（此时可能还没登录，结果为空数组）
  loadOrders()

  return {
    orders,
    isLoading,
    isReady,
    addOrder,
    getOrderById,
    deleteOrder,
    getOrdersCount,
    loadOrders,
  }
})