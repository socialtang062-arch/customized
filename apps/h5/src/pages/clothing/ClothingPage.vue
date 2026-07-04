<template>
  <div class="clothing-page">
    <PageHeader
      title="选择装备"
      :flow="flow"
      step="装备"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <div class="main-layout">
        <!-- Left: Large T-shirt Preview with Controls -->
        <div class="preview-section">
          <div class="preview-area">
            <div class="tshirt-container">
              <div ref="tshirtRef">
                <TShirt
                  :color-id="selectedColor"
                  :emoji="getEmoji()"
                  :image-url="getImage()"
                  :scale="2"
                  :e-size="patternSize"
                  :e-x="patternX"
                  :e-y="patternY"
                  :is-exporting="isDownloading"
                />
              </div>
            </div>
          </div>

          <!-- Pattern Adjustment Controls (placed below preview area to avoid covering the t-shirt) -->
          <div class="adjust-controls">
            <div class="button-group">
              <button v-show="!isDownloading && !isGeneratingModel" class="download-btn" @click="downloadTshirt">
                ⬇️ 下载
              </button>
              <button v-show="!isDownloading && !isGeneratingModel" class="model-btn" @click="generateModelTryOn">
                👤 模特试穿
              </button>
              <button v-show="isGeneratingModel" class="download-btn loading" disabled>
                模特生成中...
              </button>
              <button v-show="isModelResultReady" class="download-btn" @click="downloadModelResult">
                ⬇️ 下载效果图
              </button>
            </div>
            <div class="control-row">
              <div class="size-control">
                <span class="control-label">大小</span>
                <div class="size-btns">
                  <button class="ctrl-btn" @click="shrink">−</button>
                  <span class="size-value">{{ patternSize }}%</span>
                  <button class="ctrl-btn" @click="grow">+</button>
                </div>
              </div>
              <button class="center-btn" @click="centerPattern">居中</button>
            </div>
            <div class="position-pad">
              <div class="pad-row">
                <button class="pad-btn" disabled>↖</button>
                <button class="pad-btn" @click="moveUp">↑</button>
                <button class="pad-btn" disabled>↗</button>
              </div>
              <div class="pad-row">
                <button class="pad-btn" @click="moveLeft">←</button>
                <button class="pad-btn center-dot" @click="centerPattern">⊙</button>
                <button class="pad-btn" @click="moveRight">→</button>
              </div>
              <div class="pad-row">
                <button class="pad-btn" disabled>↙</button>
                <button class="pad-btn" @click="moveDown">↓</button>
                <button class="pad-btn" disabled>↘</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Color and Size Selection -->
        <div class="options-section">
          <!-- Color selection -->
          <Card style="padding: 14px; margin-bottom: 12px;">
            <div class="section-label">🎨 T 恤颜色</div>
            <div class="color-options">
              <div
                v-for="c in SHIRT_COLORS"
                :key="c.id"
                class="color-item"
                :class="{ active: selectedColor === c.id }"
                @click="selectedColor = c.id"
              >
                <div
                  class="color-swatch"
                  :style="{
                    background: c.hex,
                    borderColor: selectedColor === c.id ? 'var(--d-red)' : c.border,
                    boxShadow: selectedColor === c.id
                      ? `0 0 0 1.5px ${c.border}, 0 0 0 4px var(--d-red-glow)`
                      : `0 0 0 1.5px ${c.border}`,
                  }"
                ></div>
                <span class="color-name">{{ c.name }}</span>
              </div>
            </div>
          </Card>

          <!-- Size selection -->
          <Card style="padding: 14px;">
            <div class="section-label">📏 尺码</div>
            <div class="size-options">
              <button
                v-for="s in [...CHILD_SIZES, ...ADULT_SIZES]"
                :key="s"
                class="size-btn"
                :class="{ active: selectedSize === s }"
                @click="selectedSize = s"
              >
                {{ s }}
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>

    <BottomBar>
      <PrimaryButton :disabled="!selectedSize || isSubmitting" @click="openOrderModal">
        <template v-if="isSubmitting">保存中...</template>
        <template v-else-if="selectedSize">🎽 提交订单 ({{ selectedSize }})</template>
        <template v-else>请选择尺码</template>
      </PrimaryButton>
    </BottomBar>

    <!-- Order Number Modal -->
    <div v-if="showOrderModal" class="modal-overlay" @click.self="showOrderModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>填写订单号</h3>
          <button class="close-btn" @click="showOrderModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="order-preview">
            <TShirt
              :color-id="selectedColor"
              :emoji="getEmoji()"
              :image-url="getImage()"
              :scale="1.4"
              :e-size="patternSize"
              :e-x="patternX"
              :e-y="patternY"
            />
            <div class="preview-info">
              <div class="info-row">
                <span class="info-label">尺码</span>
                <span class="info-value">{{ selectedSize }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">颜色</span>
                <span class="info-value">
                  <span
                    class="color-dot"
                    :style="{ background: getColorHex(selectedColor) }"
                  ></span>
                  {{ getColorName(selectedColor) }}
                </span>
              </div>
            </div>
          </div>
          <div class="input-group">
            <label class="input-label">订单号</label>
            <input
              v-model="orderNumber"
              type="text"
              class="text-input"
              placeholder="请输入订单号"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showOrderModal = false">取消</button>
          <button
            class="confirm-btn"
            :disabled="!orderNumber.trim() || isSubmitting"
            @click="submitOrder"
          >
            {{ isSubmitting ? '保存中...' : '确认保存' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Full Screen Preview Modal (for model try-on) -->
    <div v-if="showModelModal" class="preview-full-overlay" @click="closeModelModal">
      <img v-if="modelResultImage" :src="modelResultImage" alt="模特效果图" class="preview-full-img" @click.stop />
      <div v-if="isGeneratingModel" class="model-loading">
        <div class="loading-spinner"></div>
        <p>正在生成模特效果图...</p>
      </div>
      <button class="preview-close-btn" @click="closeModelModal">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import { useOrdersStore } from '@/stores/orders'
import { aiService } from '@/services/aiService'
import { SHIRT_COLORS, CHILD_SIZES, ADULT_SIZES } from '@/utils/constants'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import Card from '@/components/Card.vue'
import TShirt from '@/components/TShirt.vue'

// Import t-shirt images for canvas-based export
import whiteShirt from '@/assets/tshirt/white.png'
import blackShirt from '@/assets/tshirt/black.png'
import skyblueShirt from '@/assets/tshirt/skyblue.png'
import pinkShirt from '@/assets/tshirt/pink.png'

const SHIRT_IMAGE_MAP: Record<string, string> = {
  white: whiteShirt,
  black: pinkShirt,
  skyblue: skyblueShirt,
  pink: blackShirt,
}

const router = useRouter()
const designStore = useDesignStore()
const ordersStore = useOrdersStore()

const flow = computed(() => designStore.draft.flow || 'food')
const selectedColor = ref(designStore.draft.shirtColor || 'white')
const selectedSize = ref(designStore.draft.size || '')
const isSubmitting = ref(false)
const showOrderModal = ref(false)
const orderNumber = ref('')
const tshirtRef = ref<HTMLElement | null>(null)

// Pattern adjustment state
const isDownloading = ref(false)
const patternSize = ref(52)
const patternX = ref(0)
const patternY = ref(0)

// Model try-on state
const isGeneratingModel = ref(false)
const isModelResultReady = ref(false)
const modelResultImage = ref('')
const showModelModal = ref(false)

function getEmoji() {
  const flowVal = flow.value
  if (flowVal === 'food') return '🍩'
  if (flowVal === 'zodiac') return '🐲'
  if (flowVal === 'hot') return '⚡'
  return undefined
}

function getImage() {
  // Priority 1: Explicitly chosen pattern URL from the result page
  // (works for any flow, including pet/portrait with history images).
  const chosen = designStore.selectedPatternUrl
  if (chosen) {
    return chosen
  }

  const flowVal = flow.value
  if (flowVal === 'image') {
    return designStore.draft.uploadedImage || undefined
  }
  if (flowVal === 'pet' || flowVal === 'portrait') {
    // Fallback: generated result, then uploaded original
    const results = designStore.currentTask.results
    const idx = designStore.selectedResultIndex
    return results[idx]?.url || designStore.draft.uploadedImage || undefined
  }
  if (flowVal === 'food' || flowVal === 'zodiac' || flowVal === 'hot') {
    const results = designStore.currentTask.results
    const idx = designStore.selectedResultIndex
    return results[idx]?.url || undefined
  }
  return undefined
}

function getColorHex(colorId: string) {
  const color = SHIRT_COLORS.find(c => c.id === colorId)
  return color?.hex || '#ffffff'
}

function getColorName(colorId: string) {
  const color = SHIRT_COLORS.find(c => c.id === colorId)
  return color?.name || ''
}

async function capturePreview() {
  // No-op: order preview now shows the live TShirt component directly,
  // no longer captures to a base64 thumbnail.
}

// Helper: load an image from URL (supports data URLs and cross-origin URLs)
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = (e) => reject(new Error(`Failed to load image: ${url}`))
    img.src = url
  })
}

/**
 * Build the t-shirt composed image (with the adjusted pattern) onto a canvas.
 * This avoids html2canvas which has rendering issues with the absolutely
 * positioned pattern area.
 */
async function buildTshirtCanvas(): Promise<HTMLCanvasElement> {
  // High resolution: 4x scale of base 210x238 (840x952)
  const SCALE = 4
  const W = 210 * SCALE
  const H = 238 * SCALE
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // 1. Draw t-shirt base image
  const shirtSrc = SHIRT_IMAGE_MAP[selectedColor.value] || SHIRT_IMAGE_MAP.white
  const shirtImg = await loadImage(shirtSrc)
  ctx.drawImage(shirtImg, 0, 0, W, H)

  // 2. Draw the pattern (emoji or image) at the adjusted position/size
  // Preview uses scale=2, so we scale up pattern values by SCALE/2 = 2 to match ratio
  const imageUrl = getImage()
  const emoji = getEmoji()
  const ratio = SCALE / 2
  const patternSizeAbs = patternSize.value * ratio
  const patternXAbs = patternX.value * ratio
  const patternYAbs = patternY.value * ratio
  const chestYAbs = 90 * SCALE

  const centerX = W / 2 + patternXAbs
  const centerY = chestYAbs + patternYAbs

  if (imageUrl) {
    const patternImg = await loadImage(imageUrl)
    ctx.drawImage(patternImg, centerX - patternSizeAbs / 2, centerY - patternSizeAbs / 2, patternSizeAbs, patternSizeAbs)
  } else if (emoji) {
    ctx.font = `${Math.round(patternSizeAbs * 0.65)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(emoji, centerX, centerY)
  }

  return canvas
}

async function downloadTshirt() {
  isDownloading.value = true
  try {
    const canvas = await buildTshirtCanvas()
    const link = document.createElement('a')
    link.download = `custom-tshirt-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch (e) {
    console.error('Failed to download tshirt:', e)
    alert(`下载失败: ${e instanceof Error ? e.message : '请重试'}`)
  } finally {
    isDownloading.value = false
  }
}

async function openOrderModal() {
  showOrderModal.value = true
  await nextTick()
  capturePreview()
}

function goBack() {
  router.push('/result')
}

async function submitOrder() {
  if (!orderNumber.value.trim() || isSubmitting.value) return

  isSubmitting.value = true

  try {
    // Save current selections
    designStore.setShirtColor(selectedColor.value)
    designStore.setSize(selectedSize.value)

    // Get the t-shirt image URL (with pattern)
    const imageUrl = getImage()
    const highResUrl = designStore.draft.highResImageUrl || imageUrl

    if (!imageUrl) {
      alert('未能获取图案图片，请重试')
      return
    }

    // Add order to store
    const colorInfo = SHIRT_COLORS.find(c => c.id === selectedColor.value)
    ordersStore.addOrder({
      orderNumber: orderNumber.value.trim(),
      flow: designStore.draft.flow,
      theme: designStore.draft.theme,
      style: designStore.draft.style,
      customText: designStore.draft.customText,
      size: selectedSize.value,
      color: selectedColor.value,
      colorName: colorInfo?.name || '',
      imageUrl,
      emoji: getEmoji(),
      highResImageUrl: highResUrl,
      patternX: patternX.value,
      patternY: patternY.value,
      patternSize: patternSize.value,
    })

    // Close modal and navigate
    showOrderModal.value = false
    orderNumber.value = ''

    alert('订单已保存！')
    router.push('/')
  } catch (error) {
    console.error('保存订单失败:', error)
    alert('保存失败，请重试')
  } finally {
    isSubmitting.value = false
  }
}

// Pattern adjustment controls
function moveUp() { patternY.value = Math.max(-50, patternY.value - 3) }
function moveDown() { patternY.value = Math.min(50, patternY.value + 3) }
function moveLeft() { patternX.value = Math.max(-50, patternX.value - 3) }
function moveRight() { patternX.value = Math.min(50, patternX.value + 3) }
function centerPattern() { patternX.value = 0; patternY.value = 0 }
function grow() { patternSize.value = Math.min(200, patternSize.value + 5) }
function shrink() { patternSize.value = Math.max(30, patternSize.value - 5) }

// Model try-on functions
async function generateModelTryOn() {
  if (isGeneratingModel.value) return

  const imageUrl = getImage()
  if (!imageUrl) {
    alert('未能获取图案图片，请先生成图案')
    return
  }

  isGeneratingModel.value = true
  isModelResultReady.value = false
  modelResultImage.value = ''
  showModelModal.value = true

  try {
    // Build the t-shirt image using canvas (with the adjusted pattern)
    // so the model API receives a complete and correctly positioned pattern.
    const tshirtCanvas = await buildTshirtCanvas()
    const tshirtImageUrl = tshirtCanvas.toDataURL('image/png')

    // Prompt for model try-on
    const prompt = `A family of four wearing t-shirts with the design shown in the reference image. The group consists of a man aged 25-30, a woman aged 25-30, a 4-year-old boy, and a 13-year-old girl. All wearing the same t-shirt design. Close-up shot focusing on the upper body, showing a bit of the lower body. Professional fashion photography style, studio lighting, clean background.`

    console.log('模特试穿提示词:', prompt)

    // Call Seedream API with image-to-image
    const result = await aiService.generateImageWithSeedreamImageToImage(prompt, 1, tshirtImageUrl)

    if (result.status === 'completed' && result.images && result.images.length > 0) {
      modelResultImage.value = result.images[0].url
      isModelResultReady.value = true
      console.log('模特效果图生成成功:', modelResultImage.value)
    } else {
      throw new Error(result.error || '生成失败')
    }
  } catch (error) {
    console.error('模特试穿生成失败:', error)
    alert(`生成失败: ${error instanceof Error ? error.message : '请重试'}`)
    showModelModal.value = false
  } finally {
    isGeneratingModel.value = false
  }
}

function closeModelModal() {
  showModelModal.value = false
}

function downloadModelResult() {
  if (!modelResultImage.value) return
  const link = document.createElement('a')
  link.download = `model-tryon-${Date.now()}.png`
  link.href = modelResultImage.value
  link.click()
}
</script>

<style scoped>
.clothing-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 100px;
}

.page-content {
  padding: 16px;
}

.main-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  min-height: 500px;
}

@media (max-width: 640px) {
  .main-layout {
    flex-direction: column;
  }
}

/* Left: Preview Section */
.preview-section {
  flex: 1.2;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}

.preview-area {
  flex: 1;
  min-height: 0;
  background: var(--d-soft-bg-radial);
  border-radius: 18px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--d-border);
  position: relative;
}

.tshirt-container {
  width: 100%;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.button-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
  margin-top: 4px;
}

.download-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
  transition: all 0.2s;
}

.download-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.5);
}

.download-btn.loading {
  opacity: 0.7;
  cursor: not-allowed;
}

.download-btn.loading:hover {
  transform: none;
}

.model-btn {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(245, 87, 108, 0.4);
  transition: all 0.2s;
}

.model-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(245, 87, 108, 0.5);
}

/* Pattern Adjustment Controls (sits below the preview area, no longer overlaps) */
.adjust-controls {
  background: var(--d-card);
  border-radius: 16px;
  padding: 12px 14px;
  border: 1.5px solid var(--d-border);
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.size-control {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.control-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.control-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.size-btns {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ctrl-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  color: var(--d-text-full);
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ctrl-btn:active {
  background: var(--d-red);
  color: white;
  border-color: var(--d-red);
}

.size-value {
  font-size: 13px;
  font-weight: 700;
  color: var(--d-red);
  min-width: 40px;
  text-align: center;
}

.center-btn {
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  color: var(--d-text-sub);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.center-btn:active {
  background: var(--d-red);
  color: white;
  border-color: var(--d-red);
}

/* Position Pad */
.position-pad {
  display: grid;
  grid-template-columns: repeat(3, 34px);
  grid-template-rows: repeat(3, 34px);
  gap: 3px;
  flex-shrink: 0;
}

.pad-row {
  display: contents;
}

.pad-btn {
  border-radius: 9px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  color: var(--d-text-full);
  font-size: 15px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.pad-btn:active {
  background: var(--d-red);
  color: white;
}

.pad-btn.center-dot {
  background: var(--d-card);
  font-size: 17px;
  color: var(--d-red);
}

.pad-btn:disabled {
  opacity: 0.2;
  cursor: not-allowed;
}

/* Right: Options Section */
.options-section {
  flex: 0.8;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-label {
  font-size: 10px;
  font-weight: 800;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 10px;
}

.color-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.color-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.color-swatch {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 3px solid;
  transition: all 0.2s;
}

.color-name {
  font-size: 10px;
  font-weight: 500;
  color: var(--d-text-sub);
}

.color-item.active .color-name {
  color: var(--d-red);
  font-weight: 700;
}

.size-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.size-btn {
  padding: 8px 4px;
  border-radius: 8px;
  border: 2px solid var(--d-border);
  background: var(--d-input);
  color: var(--d-text-sub);
  font-size: 12px;
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}

.size-btn.active {
  border-color: var(--d-red);
  background: var(--d-grad);
  color: white;
  box-shadow: 0 2px 0 var(--d-red-shadow);
}

.size-btn:active:not(.active) {
  background: var(--d-border);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(74, 58, 53, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: var(--d-card);
  border-radius: 20px;
  width: 100%;
  max-width: 380px;
  overflow: hidden;
  border: 1.5px solid var(--d-border);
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
  color: var(--d-text-muted);
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: var(--d-border);
}

.modal-body {
  padding: 20px;
}

.order-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-bottom: 20px;
  padding: 18px 16px 14px;
  background: var(--d-input);
  border-radius: 14px;
  text-align: center;
}

.order-preview :deep(.tshirt-wrapper) {
  margin: 0 auto;
}

.preview-tshirt {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-info {
  display: flex;
  flex-direction: row;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.info-label {
  color: var(--d-text-muted);
  min-width: 40px;
}

.info-value {
  color: var(--d-text);
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.color-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid var(--d-border);
}

.input-group {
  margin-bottom: 8px;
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
  z-index: 10000;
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

.model-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: white;
  font-size: 16px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(255, 255, 255, 0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.input-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.text-input {
  width: 100%;
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--d-input);
  border: 2px solid var(--d-border);
  color: var(--d-text-full);
  font-size: 16px;
  font-family: inherit;
  outline: none;
  box-sizing: border-box;
}

.text-input:focus {
  border-color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.text-input::placeholder {
  color: var(--d-text-muted);
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid var(--d-border);
}

.cancel-btn {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  background: var(--d-input);
  border: 2px solid var(--d-border);
  color: var(--d-text-sub);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
}

.cancel-btn:hover {
  background: var(--d-border);
}

.confirm-btn {
  flex: 1.5;
  padding: 14px;
  border-radius: 12px;
  background: var(--d-grad);
  border: none;
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 0 var(--d-red-shadow);
  transition: all 0.15s;
}

.confirm-btn:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 2px 0 var(--d-red-shadow);
}

.confirm-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
