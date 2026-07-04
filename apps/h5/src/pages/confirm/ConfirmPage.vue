<template>
  <div class="confirm-page">
    <PageHeader
      title="确认装备"
      :flow="flow"
      step="完成"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <div class="step-indicator">
        <span class="success-badge">最终确认</span>
      </div>
      <h2 class="page-title">确认你的专属装备</h2>
      <p class="page-subtitle">确认后将提交生产，请仔细核对</p>

      <!-- Final preview -->
      <div class="final-preview">
        <TShirt
          :color-id="shirtColor"
          :emoji="getEmoji()"
          :image-url="getImage()"
          :e-size="60"
        />
        <div class="done-badge">✓ 设计完成</div>
      </div>

      <!-- Info card -->
      <div class="info-card">
        <div v-for="item in infoItems" :key="item.label" class="info-row">
          <span class="info-label">{{ item.label }}</span>
          <span class="info-value">{{ item.value }}</span>
        </div>
      </div>

      <!-- Warning -->
      <div class="warning-box">
        <span class="warning-icon">⚠️</span>
        <span class="warning-text">确认后将根据该设计进行生产，图案以实际 AI 生成结果为准，印刷效果可能与预览略有差异。</span>
      </div>
    </div>

    <BottomBar>
      <PrimaryButton @click="submitDesign">🎽 完成设计，提交生产！</PrimaryButton>
      <button class="secondary-btn" @click="goBack">返回修改</button>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import { SHIRT_COLORS, LEVEL_CONFIG, STYLES } from '@/utils/constants'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import TShirt from '@/components/TShirt.vue'

const router = useRouter()
const designStore = useDesignStore()

const flow = computed(() => designStore.draft.flow || 'food')
const shirtColor = computed(() => designStore.draft.shirtColor || 'white')
const size = computed(() => designStore.draft.size || '')
const theme = computed(() => designStore.draft.theme || '')
const customText = computed(() => designStore.draft.customText || '')
const style = computed(() => designStore.draft.style || '')

const colorData = computed(() => {
  return SHIRT_COLORS.find(c => c.id === shirtColor.value) || SHIRT_COLORS[0]
})

const levelConfig = computed(() => {
  return LEVEL_CONFIG.find(l => l.id === flow.value)
})

const styleName = computed(() => {
  const s = STYLES.find(s => s.id === style.value)
  return s?.name || ''
})

const infoItems = computed(() => [
  { label: '关卡类型', value: levelConfig.value?.name || '' },
  { label: '图案主题', value: theme.value || '—' },
  { label: '定制文字', value: customText.value || '（无）' },
  { label: '风格技能', value: styleName.value },
  { label: 'T 恤颜色', value: colorData.value.name },
  { label: '装备尺码', value: size.value },
])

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
  return undefined
}

function goBack() {
  router.push('/preview')
}

function submitDesign() {
  designStore.setCurrentStep(6)
  router.push('/success')
}
</script>

<style scoped>
.confirm-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 110px;
}

.page-content {
  padding-top: 18px;
}

.step-indicator {
  padding: 0 16px;
  margin-bottom: 4px;
}

.success-badge {
  background: rgba(16, 185, 129, 0.20);
  color: #10B981;
  font-size: 10px;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 6px;
}

.page-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--d-text-full);
  margin: 0 0 3px;
  padding: 0 16px;
}

.page-subtitle {
  font-size: 13px;
  color: var(--d-text-sub);
  margin: 0 0 12px;
  padding: 0 16px;
}

.final-preview {
  background: var(--d-soft-bg-radial);
  margin: 0 16px 14px;
  border-radius: 18px;
  padding: 24px 0;
  display: flex;
  justify-content: center;
  border: 1.5px solid var(--d-border);
  position: relative;
}

.done-badge {
  position: absolute;
  top: 12px;
  right: 14px;
  background: rgba(16, 185, 129, 0.12);
  color: #10B981;
  font-size: 11px;
  font-weight: 800;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.25);
}

.info-card {
  margin: 0 16px 12px;
  background: var(--d-card);
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--d-border);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 16px;
  border-bottom: 1px solid var(--d-border);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 13px;
  color: var(--d-text-sub);
}

.info-value {
  font-size: 13px;
  font-weight: 800;
  color: var(--d-text-full);
}

.warning-box {
  margin: 0 16px;
  padding: 13px 14px;
  background: rgba(255, 209, 102, 0.07);
  border-radius: 12px;
  border: 1px solid rgba(255, 209, 102, 0.22);
  font-size: 12px;
  color: var(--d-gold);
  line-height: 1.7;
  display: flex;
  gap: 8px;
}

.warning-icon {
  flex-shrink: 0;
}

.warning-text {
  flex: 1;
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
</style>
