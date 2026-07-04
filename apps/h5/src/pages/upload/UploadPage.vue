<template>
  <div class="upload-page">
    <PageHeader
      title="上传照片"
      :flow="flow"
      step="上传"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <div class="step-indicator">
        <span class="step-badge">第 1 步</span>
        <span class="step-desc">上传你的{{ uploadTitle }}图案</span>
      </div>
      <h2 class="page-title">上传{{ uploadTitle }}，开始定制你的专属服装</h2>

      <div class="upload-area" @click="triggerUpload">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleFileChange"
        />

        <div v-if="!imageUrl" class="upload-placeholder">
          <div class="upload-icon">
            <span>📤</span>
          </div>
          <p class="upload-title">点击上传{{ uploadTitle }}图案</p>
          <p class="upload-hint">{{ uploadHint }}</p>
        </div>

        <div v-else class="upload-preview">
          <img :src="imageUrl" alt="uploaded" class="preview-image" />
          <button class="remove-btn" @click.stop="removeImage">
            <span>✕</span>
          </button>
          <p class="preview-text">✓ 照片已上传，点击重新选择</p>
        </div>
      </div>

      <Card v-if="!imageUrl" style="margin: 12px 16px; padding: 14px 16px;">
        <div class="tips-title">📸 上传小贴士</div>
        <div class="tips-item">{{ isImageFlow ? '🖼️ 图片清晰，白底背景效果最佳' : isPet ? '🐾 宠物正脸清晰，背景简洁' : '👤 正面人像，光线均匀' }}</div>
        <div class="tips-item">💡 图案最好有透明背景</div>
        <div class="tips-item">📐 主体居中，占画面 60% 以上</div>
      </Card>
    </div>

    <BottomBar>
      <PrimaryButton :disabled="!imageUrl" @click="goNext">
        <template v-if="imageUrl">下一步：添加元素 →</template>
        <template v-else>请先上传照片</template>
      </PrimaryButton>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import Card from '@/components/Card.vue'

const router = useRouter()
const designStore = useDesignStore()

const flow = computed(() => designStore.draft.flow || 'pet')
const isPet = computed(() => flow.value === 'pet')
const isImageFlow = computed(() => flow.value === 'image')

const uploadTitle = computed(() => {
  if (isImageFlow.value) return '图案'
  return isPet.value ? '宠物' : ''
})

const uploadHint = computed(() => {
  if (isImageFlow.value) return '支持 JPG / PNG · 图案清晰可见'
  return '支持 JPG / PNG · 建议清晰正面照'
})

const fileInput = ref<HTMLInputElement | null>(null)
const imageUrl = ref(designStore.draft.uploadedImage || '')

function triggerUpload() {
  fileInput.value?.click()
}

function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    imageUrl.value = ev.target?.result as string
  }
  reader.readAsDataURL(file)
}

function removeImage() {
  imageUrl.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function goBack() {
  router.push('/')
}

function goNext() {
  if (!imageUrl.value) return
  designStore.setUploadedImage(imageUrl.value)
  
  if (isImageFlow.value) {
    // For image flow, go directly to result page (which will show the uploaded image as a card)
    router.push('/result')
  } else {
    router.push('/elements-style')
  }
}
</script>

<style scoped>
.upload-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 100px;
}

.page-content {
  padding-top: 20px;
}

.step-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  margin-bottom: 6px;
}

.step-badge {
  background: var(--d-grad);
  font-size: 10px;
  font-weight: 800;
  color: white;
  padding: 3px 10px;
  border-radius: 6px;
  box-shadow: 0 2px 0 var(--d-red-shadow);
}

.step-desc {
  font-size: 11px;
  color: var(--d-text-sub);
  font-weight: 600;
}

.page-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--d-text-full);
  margin: 0 0 14px;
  padding: 0 16px;
}

.upload-area {
  margin: 0 16px 14px;
  background: var(--d-card);
  border: 2px dashed var(--d-border);
  border-radius: 18px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-area:has(.upload-preview) {
  border-color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.upload-placeholder {
  padding: 24px 0;
}

.upload-icon {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: var(--d-pink-10);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
  border: 1.5px solid var(--d-pink-25);
}

.upload-icon span {
  font-size: 26px;
}

.upload-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--d-text-full);
  margin: 0 0 6px;
}

.upload-hint {
  font-size: 13px;
  color: var(--d-text-sub);
  margin: 0;
}

.upload-preview {
  display: inline-block;
  position: relative;
}

.preview-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 14px;
  object-fit: cover;
  box-shadow: 0 4px 20px rgba(74, 58, 53, 0.15);
}

.remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(74, 58, 53, 0.15);
}

.remove-btn span {
  font-size: 13px;
  color: var(--d-text-full);
}

.preview-text {
  margin: 12px 0 0;
  font-size: 13px;
  color: var(--d-text-sub);
  font-weight: 600;
}

.tips-title {
  font-size: 12px;
  font-weight: 800;
  color: var(--d-text-full);
  margin-bottom: 8px;
}

.tips-item {
  font-size: 12px;
  color: var(--d-text-sub);
  margin-bottom: 4px;
  line-height: 1.6;
}
</style>
