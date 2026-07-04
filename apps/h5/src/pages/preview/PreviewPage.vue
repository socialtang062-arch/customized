<template>
  <div class="preview-page">
    <PageHeader
      title="装备编辑器"
      :flow="flow"
      step="调整"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <!-- T-shirt preview -->
      <div class="preview-area" @click="handlePreviewAreaClick">
        <TShirt
          :color-id="shirtColor"
          :emoji="getEmoji()"
          :image-url="getImage()"
          :scale="0.88"
          :e-size="patternSize"
          :e-x="patternX"
          :e-y="patternY"
          :e-rot="patternRot"
          show-border
          @pattern-click="openAdjustModal"
        />
        <div class="preview-badge">点击调整位置和大小</div>
      </div>

      <!-- Control panel -->
      <Card style="padding: 16px; margin: 0 16px 12px;">
        <div class="section-label">🕹️ 快捷操作</div>

        <div class="control-item">
          <div class="control-header">
            <span class="control-label">🔍 图案大小</span>
            <span class="control-value">{{ patternSize }}%</span>
          </div>
          <input type="range" class="range-slider" min="30" max="100" v-model.number="patternSize" />
        </div>

        <div class="control-item">
          <div class="control-header">
            <span class="control-label">↕ 上下位置</span>
            <span class="control-value">{{ patternY > 0 ? '+' : '' }}{{ patternY }}</span>
          </div>
          <input type="range" class="range-slider" min="-50" max="50" v-model.number="patternY" />
        </div>

        <div class="control-item">
          <div class="control-header">
            <span class="control-label">↔ 左右位置</span>
            <span class="control-value">{{ patternX > 0 ? '+' : '' }}{{ patternX }}</span>
          </div>
          <input type="range" class="range-slider" min="-50" max="50" v-model.number="patternX" />
        </div>
      </Card>

      <!-- Quick actions -->
      <div class="quick-actions">
        <button class="action-btn" @click="rotatePattern">
          <span>↻</span> 旋转 90°
        </button>
        <button class="action-btn" @click="centerPattern">
          <span>⊙</span> 居中
        </button>
        <button class="action-btn" @click="resetPattern">
          <span>↺</span> 重置
        </button>
      </div>
    </div>

    <BottomBar>
      <PrimaryButton @click="confirmEquip">确认装备 ✓</PrimaryButton>
      <button class="secondary-btn" @click="changePattern">换图案卡</button>
    </BottomBar>

    <!-- Adjust Modal -->
    <Teleport to="body">
      <div v-if="showAdjustModal" class="modal-overlay" @click.self="closeModal">
        <div class="adjust-modal">
          <div class="modal-header">
            <span>调整图案</span>
            <button class="close-btn" @click="closeModal">✕</button>
          </div>

          <!-- Mini preview -->
          <div class="mini-preview">
            <TShirt
              :color-id="shirtColor"
              :emoji="getEmoji()"
              :image-url="getImage()"
              :scale="0.7"
              :e-size="patternSize"
              :e-x="patternX"
              :e-y="patternY"
              :e-rot="patternRot"
            />
          </div>

          <!-- Position control -->
          <div class="control-section">
            <div class="control-label">📍 位置</div>
            <div class="position-pad">
              <div class="pad-row">
                <button class="pad-btn" disabled>↖</button>
                <button class="pad-btn" @click="moveUp">↑</button>
                <button class="pad-btn" disabled>↗</button>
              </div>
              <div class="pad-row">
                <button class="pad-btn" @click="moveLeft">←</button>
                <button class="pad-btn center-btn" @click="centerPattern">⊙</button>
                <button class="pad-btn" @click="moveRight">→</button>
              </div>
              <div class="pad-row">
                <button class="pad-btn" disabled>↙</button>
                <button class="pad-btn" @click="moveDown">↓</button>
                <button class="pad-btn" disabled>↘</button>
              </div>
            </div>
          </div>

          <!-- Scale control -->
          <div class="control-section">
            <div class="control-label">🔍 大小 <span class="value-badge">{{ patternSize }}%</span></div>
            <div class="scale-controls">
              <button class="scale-btn" @click="shrink">-</button>
              <div class="scale-bar">
                <div class="scale-fill" :style="{ width: `${((patternSize - 30) / 70) * 100}%` }"></div>
              </div>
              <button class="scale-btn" @click="grow">+</button>
            </div>
          </div>

          <!-- Rotation -->
          <div class="control-section">
            <button class="action-btn full-width" @click="rotatePattern">
              <span>↻</span> 旋转 90°
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import Card from '@/components/Card.vue'
import TShirt from '@/components/TShirt.vue'

const router = useRouter()
const designStore = useDesignStore()

const flow = computed(() => designStore.draft.flow || 'food')
const shirtColor = computed(() => designStore.draft.shirtColor || 'white')

const patternSize = ref(58)
const patternX = ref(0)
const patternY = ref(0)
const patternRot = ref(0)

const showAdjustModal = ref(false)

function handlePreviewAreaClick() {
  openAdjustModal()
}

onMounted(() => {
  window.addEventListener('openAdjustModal', handleOpenAdjustModal)
})

onUnmounted(() => {
  window.removeEventListener('openAdjustModal', handleOpenAdjustModal)
})

function getEmoji() {
  const flowVal = flow.value
  if (flowVal === 'food') return '🍩'
  if (flowVal === 'zodiac') return '🐲'
  if (flowVal === 'hot') return '⚡'
  return undefined
}

function getImage() {
  const flowVal = flow.value
  if (flowVal === 'pet' || flowVal === 'portrait') {
    return designStore.draft.uploadedImage || undefined
  }
  if (flowVal === 'food' || flowVal === 'zodiac' || flowVal === 'hot') {
    const results = designStore.currentTask.results
    const idx = designStore.selectedResultIndex
    return results[idx]?.url || undefined
  }
  return undefined
}

function openAdjustModal() {
  console.log('openAdjustModal called', showAdjustModal.value)
  showAdjustModal.value = true
  console.log('showAdjustModal is now', showAdjustModal.value)
}

function closeModal() {
  showAdjustModal.value = false
}

function moveLeft() {
  patternX.value = Math.max(-50, patternX.value - 2)
}

function moveRight() {
  patternX.value = Math.min(50, patternX.value + 2)
}

function moveUp() {
  patternY.value = Math.max(-50, patternY.value - 2)
}

function moveDown() {
  patternY.value = Math.min(50, patternY.value + 2)
}

function shrink() {
  patternSize.value = Math.max(30, patternSize.value - 5)
}

function grow() {
  patternSize.value = Math.min(100, patternSize.value + 5)
}

function rotatePattern() {
  patternRot.value = (patternRot.value + 90) % 360
}

function centerPattern() {
  patternX.value = 0
  patternY.value = 0
}

function resetPattern() {
  patternSize.value = 58
  patternX.value = 0
  patternY.value = 0
  patternRot.value = 0
}

function goBack() {
  router.push('/clothing')
}

function changePattern() {
  router.push('/result')
}

function confirmEquip() {
  designStore.setCurrentStep(5)
  router.push('/confirm')
}
</script>

<style scoped>
.preview-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 110px;
}

.page-content {
  padding-top: 16px;
}

.preview-area {
  background: var(--d-soft-bg-radial);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 28px 0 24px;
  border-bottom: 1px solid var(--d-border);
  position: relative;
  cursor: pointer;
}

.preview-area:active {
  background: var(--d-soft-bg-radial);
}

.preview-badge {
  position: absolute;
  top: 12px;
  right: 16px;
  background: var(--d-pink-12);
  color: var(--d-red);
  font-size: 10px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid var(--d-pink-25);
}

.section-label {
  font-size: 10px;
  font-weight: 800;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 14px;
}

.control-item {
  margin-bottom: 16px;
}

.control-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.control-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--d-text-full);
}

.control-value {
  font-size: 11px;
  font-weight: 800;
  color: var(--d-red);
  background: var(--d-pink-10);
  padding: 2px 9px;
  border-radius: 20px;
  border: 1px solid var(--d-pink-25);
}

.range-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 28px;
  background: transparent;
  cursor: pointer;
}

.range-slider::-webkit-slider-track {
  height: 5px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 3px;
}

.range-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--d-grad);
  border: 3px solid var(--d-bg);
  box-shadow: 0 2px 0 var(--d-red-shadow), 0 2px 8px var(--d-red-glow);
  margin-top: -10px;
}

.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 9px;
  padding: 0 16px;
}

.action-btn {
  padding: 12px 8px;
  border-radius: 12px;
  background: var(--d-card);
  border: 1.5px solid var(--d-border);
  cursor: pointer;
  font-size: 12px;
  font-family: inherit;
  font-weight: 700;
  color: var(--d-text-full);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 0 rgba(74, 58, 53, 0.15);
}

.action-btn span:first-child {
  font-size: 18px;
}

.secondary-btn {
  width: 100%;
  padding: 13px;
  border-radius: 14px;
  border: 1.5px solid var(--d-border);
  font-size: 14px;
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;
  background: var(--d-input);
  color: var(--d-text-sub);
  margin-top: 8px;
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(74, 58, 53, 0.55);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.adjust-modal {
  background: var(--d-card);
  border-radius: 24px 24px 0 0;
  padding: 20px;
  width: 100%;
  max-width: 400px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 700;
  color: var(--d-text-full);
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--d-input);
  border: none;
  color: var(--d-text-sub);
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-preview {
  background: var(--d-soft-bg-radial);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  border-radius: 16px;
  margin-bottom: 20px;
}

.control-section {
  margin-bottom: 20px;
}

.control-section .control-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.value-badge {
  font-size: 11px;
  font-weight: 800;
  color: var(--d-red);
  background: var(--d-pink-10);
  padding: 2px 9px;
  border-radius: 20px;
  border: 1px solid var(--d-pink-25);
}

/* Position pad */
.position-pad {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.pad-row {
  display: flex;
  gap: 4px;
}

.pad-btn {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  font-size: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--d-text-full);
  transition: all 0.15s;
}

.pad-btn:active:not(:disabled) {
  background: var(--d-red);
  border-color: var(--d-red);
  color: white;
  transform: scale(0.95);
}

.pad-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.center-btn {
  font-size: 24px;
  color: var(--d-red);
}

/* Scale controls */
.scale-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.scale-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--d-grad);
  border: none;
  font-size: 24px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px var(--d-red-glow);
  transition: all 0.15s;
}

.scale-btn:active {
  transform: scale(0.92);
}

.scale-bar {
  flex: 1;
  height: 8px;
  background: var(--d-input);
  border-radius: 4px;
  overflow: hidden;
}

.scale-fill {
  height: 100%;
  background: var(--d-grad);
  border-radius: 4px;
  transition: width 0.2s;
}

.action-btn.full-width {
  flex-direction: row;
  justify-content: center;
  width: 100%;
  padding: 14px;
}
</style>
