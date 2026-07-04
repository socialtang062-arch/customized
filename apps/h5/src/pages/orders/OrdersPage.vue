<template>
  <div class="orders-page">
    <PageHeader title="我的订单" :show-back="true" @back="goBack" />

    <div class="page-content">
      <div v-if="isLoading" class="empty-state">
        <p class="empty-text">加载中...</p>
      </div>
      <div v-else-if="ordersStore.orders.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <p class="empty-text">暂无订单记录</p>
        <p class="empty-hint">完成设计后可在服装页面提交订单</p>
      </div>

      <div v-else class="orders-list">
        <div
          v-for="order in ordersStore.orders"
          :key="order.id"
          class="order-card"
          @click="openOrderDetail(order)"
        >
          <div class="order-header">
            <span class="order-number">{{ order.orderNumber }}</span>
            <span class="order-date">{{ formatDate(order.createdAt) }}</span>
          </div>

          <div class="order-body">
            <div class="order-image">
              <img :src="order.imageUrl" :alt="order.theme" />
            </div>
            <div class="order-info">
              <div class="order-title">{{ getFlowName(order.flow) }}</div>
              <div class="order-detail">
                <span class="detail-item">
                  <span class="detail-label">尺码</span>
                  <span class="detail-value">{{ order.size }}</span>
                </span>
                <span class="detail-item">
                  <span class="detail-label">颜色</span>
                  <span class="detail-value">
                    <span
                      class="color-dot"
                      :style="{ background: getColorHex(order.color) }"
                    ></span>
                    {{ order.colorName }}
                  </span>
                </span>
                <span v-if="order.customText" class="detail-item">
                  <span class="detail-label">文字</span>
                  <span class="detail-value">{{ order.customText }}</span>
                </span>
              </div>
            </div>
          </div>

          <div class="order-actions">
            <button class="delete-btn" @click.stop="confirmDelete(order.id)">
              删除订单
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Modal -->
    <div v-if="selectedOrder" class="modal-overlay" @click.self="closeOrderDetail">
      <div class="modal-content">
        <div class="modal-header">
          <h3>订单详情</h3>
          <button class="close-btn" @click="closeOrderDetail">×</button>
        </div>
        <div class="modal-body">
          <div class="order-preview" ref="previewRef">
            <TShirt
              :color-id="selectedOrder.color"
              :emoji="selectedOrder.emoji"
              :image-url="selectedOrder.imageUrl"
              :scale="2"
              :e-size="selectedOrder.patternSize || 52"
              :e-x="selectedOrder.patternX || 0"
              :e-y="selectedOrder.patternY || 0"
            />
          </div>
          <div class="preview-thumbnail" @click="showFullPreview = true">
            <img :src="capturedImage" alt="预览图" v-if="capturedImage" />
            <span class="thumbnail-hint">点击查看效果图大图</span>
          </div>
          <div class="action-btns">
            <button class="action-btn download-btn" @click="downloadPattern">
              <span class="btn-icon">⬇️</span>
              下载图案
            </button>
            <button class="action-btn preview-btn" @click="showFullPreview = true">
              <span class="btn-icon">👕</span>
              查看效果图
            </button>
          </div>
          <div class="order-info-detail">
            <div class="info-row">
              <span class="info-label">订单号</span>
              <span class="info-value">{{ selectedOrder.orderNumber }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">尺码</span>
              <span class="info-value">{{ selectedOrder.size }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">颜色</span>
              <span class="info-value">
                <span class="color-dot" :style="{ background: getColorHex(selectedOrder.color) }"></span>
                {{ selectedOrder.colorName }}
              </span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeOrderDetail">关闭</button>
        </div>
      </div>
    </div>

    <!-- Full Screen Preview Modal -->
    <div v-if="showFullPreview" class="preview-full-overlay" @click="showFullPreview = false">
      <img :src="capturedImage" alt="预览图" class="preview-full-img" @click.stop />
      <button class="preview-close-btn" @click="showFullPreview = false">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrdersStore, type DesignOrder } from '@/stores/orders'
import { SHIRT_COLORS } from '@/utils/constants'
import html2canvas from 'html2canvas'
import PageHeader from '@/components/PageHeader.vue'
import TShirt from '@/components/TShirt.vue'

const router = useRouter()
const ordersStore = useOrdersStore()

const selectedOrder = ref<DesignOrder | null>(null)
const previewRef = ref<HTMLElement | null>(null)
const capturedImage = ref('')
const showFullPreview = ref(false)
const isLoading = ref(true)

onMounted(async () => {
  // 确保订单数据加载完成
  await ordersStore.loadOrders()
  isLoading.value = false
})

function goBack() {
  router.back()
}

function formatDate(date: Date) {
  const d = new Date(date)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function getFlowName(flow: string) {
  const names: Record<string, string> = {
    food: '美食系列',
    zodiac: '生肖系列',
    pet: '宠物系列',
    portrait: '人像系列',
    hot: '热门系列',
  }
  return names[flow] || '定制系列'
}

function getColorHex(colorId: string) {
  const color = SHIRT_COLORS.find(c => c.id === colorId)
  return color?.hex || '#ffffff'
}

function confirmDelete(id: string) {
  if (confirm('确定要删除这个订单吗？')) {
    ordersStore.deleteOrder(id)
  }
}

async function openOrderDetail(order: DesignOrder) {
  selectedOrder.value = order
  await nextTick()
  if (previewRef.value) {
    try {
      const canvas = await html2canvas(previewRef.value, {
        backgroundColor: null,
        scale: 2,
      })
      capturedImage.value = canvas.toDataURL('image/png')
    } catch (e) {
      console.error('Failed to capture preview:', e)
    }
  }
}

function closeOrderDetail() {
  selectedOrder.value = null
  capturedImage.value = ''
  showFullPreview.value = false
}

function downloadPattern() {
  if (!selectedOrder.value) return
  const link = document.createElement('a')
  link.href = selectedOrder.value.imageUrl
  link.download = `pattern-${selectedOrder.value.orderNumber}.png`
  link.click()
}

function downloadPreview() {
  if (!capturedImage.value) return
  const link = document.createElement('a')
  link.href = capturedImage.value
  link.download = `preview-${selectedOrder.value?.orderNumber}.png`
  link.click()
}

ordersStore.loadOrders()
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 20px;
}

.page-content {
  padding: 16px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  font-weight: 700;
  color: var(--d-text-full);
  margin: 0 0 8px;
}

.empty-hint {
  font-size: 13px;
  color: var(--d-text-sub);
  margin: 0;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: var(--d-card);
  border: 1.5px solid var(--d-border);
  border-radius: 16px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--d-border);
  background: rgba(255, 255, 255, 0.03);
}

.order-number {
  font-size: 14px;
  font-weight: 700;
  color: var(--d-red);
  font-family: 'Courier New', monospace;
}

.order-date {
  font-size: 11px;
  color: var(--d-text-muted);
}

.order-body {
  display: flex;
  gap: 16px;
  padding: 16px;
}

.order-image {
  width: 100px;
  height: 100px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--d-input);
}

.order-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.order-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
}

.order-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--d-text-full);
}

.order-detail {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.detail-label {
  color: var(--d-text-muted);
  min-width: 36px;
}

.detail-value {
  color: var(--d-text-sub);
  display: flex;
  align-items: center;
  gap: 6px;
}

.color-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid var(--d-border);
}

.order-actions {
  padding: 12px 16px;
  border-top: 1px solid var(--d-border);
  display: flex;
  justify-content: flex-end;
}

.delete-btn {
  padding: 6px 14px;
  border-radius: 8px;
  background: transparent;
  border: 1.5px solid var(--d-border);
  color: var(--d-text-muted);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.delete-btn:hover {
  border-color: var(--d-red);
  color: var(--d-red);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--d-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal-content {
  background: var(--d-card);
  border-radius: 20px;
  width: 100%;
  max-width: 400px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(74, 58, 53, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--d-border);
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--d-text-full);
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--d-input);
  border: none;
  font-size: 20px;
  color: var(--d-text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid var(--d-border);
}

.cancel-btn {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  background: var(--d-input);
  border: none;
  color: var(--d-text-sub);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

/* Order Preview */
.order-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: var(--d-input);
  border-radius: 16px;
  margin-bottom: 16px;
}

.preview-thumbnail {
  margin-bottom: 16px;
  padding: 12px;
  background: var(--d-input);
  border-radius: 12px;
  cursor: pointer;
  text-align: center;
}

.preview-thumbnail img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  object-fit: contain;
}

.thumbnail-hint {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: var(--d-text-muted);
}

/* Action Buttons */
.action-btns {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.download-btn {
  background: var(--d-red);
  color: white;
}

.download-btn:hover {
  opacity: 0.9;
}

.preview-btn {
  background: var(--d-input);
  color: var(--d-text-sub);
  border: 1.5px solid var(--d-border);
}

.preview-btn:hover {
  border-color: var(--d-red);
  color: var(--d-red);
}

.btn-icon {
  font-size: 16px;
}

/* Order Info Detail */
.order-info-detail {
  padding: 16px;
  background: var(--d-input);
  border-radius: 12px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  font-size: 14px;
}

.info-row:not(:last-child) {
  border-bottom: 1px solid var(--d-border);
}

.info-label {
  color: var(--d-text-muted);
  min-width: 60px;
}

.info-value {
  color: var(--d-text);
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.color-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid var(--d-border);
}

/* Full Screen Preview Modal */
.preview-full-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(74, 58, 53, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.preview-full-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 12px;
}

.preview-close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
