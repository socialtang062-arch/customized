<template>
  <div class="result-page">
    <PageHeader
      title="图案预览"
      :flow="flow"
      step="预览"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <!-- Main pattern preview -->
      <div class="single-pattern">
        <div class="pattern-container" @click="openPreview(currentImage)">
          <img :src="currentImage" alt="pattern" class="pattern-img" />
        </div>

        <!-- Style group: label + all images in this style -->
        <div v-if="groupedResults.length > 1" class="style-groups">
          <div
            v-for="group in groupedResults"
            :key="group.styleId"
            class="style-group"
          >
            <div class="style-group-header">
              <span class="style-group-emoji">{{ group.emoji }}</span>
              <span class="style-group-name">{{ group.styleName }}</span>
              <span class="style-group-count">×{{ group.images.length }}</span>
            </div>
            <div class="style-group-scroll">
              <div
                v-for="(img, imgIdx) in group.images"
                :key="imgIdx"
                class="style-thumb"
                :class="{ active: isImageSelected(img.url) }"
                @click="selectImage(img.url)"
              >
                <img :src="img.url" alt="style preview" />
                <div v-if="isImageSelected(img.url)" class="thumb-check">✓</div>
              </div>
            </div>
          </div>
        </div>

        <!-- History thumbnails (single-style legacy) -->
        <div class="history-section" v-if="historyImages.length > 1">
          <div class="history-label">历史图案</div>
          <div class="history-scroll">
            <div
              v-for="(img, index) in historyImages"
              :key="img.selectedAt.getTime()"
              class="history-item"
              :class="{ active: selectedHistoryIndex === index }"
            >
              <img :src="img.url" alt="history" class="history-thumb" @click.stop="selectFromHistory(index); openPreview(img.url)" />
              <button class="history-delete" @click.stop="deleteFromHistory(index)">✕</button>
              <div v-if="selectedHistoryIndex === index" class="history-check">✓</div>
            </div>
          </div>
        </div>

        <!-- Action buttons -->
        <div class="pattern-actions">
          <button
            class="action-btn"
            :disabled="isRemovingBg"
            @click="removeBackground"
          >
            <span v-if="isRemovingBg">⏳</span>
            <span v-else>✂️</span>
            {{ isRemovingBg ? '抠图中...' : '一键抠图' }}
          </button>
          <button class="action-btn" @click="downloadImage">
            <span>⬇️</span> 下载图片
          </button>
          <button class="action-btn secondary" @click="uploadTransparentImage">
            <span>🔼</span> 上传透明底图片
          </button>
        </div>
        <input
          ref="transparentFileInput"
          type="file"
          accept="image/png,image/webp"
          style="display: none"
          @change="handleTransparentImageUpload"
        />
      </div>

      <!-- Regenerate button -->
      <div class="action-row">
        <button class="regen-btn" @click="regenerate">
          <span>🔄</span> 重新生成
        </button>
      </div>
    </div>

    <!-- Image Preview Modal -->
    <Teleport to="body">
      <div v-if="showPreview" class="preview-modal" @click="closePreview">
        <div class="preview-content" @click.stop>
          <img :src="previewImage" alt="preview" class="preview-img" />
          <button class="preview-close" @click="closePreview">✕</button>
        </div>
      </div>
    </Teleport>

    <BottomBar>
      <PrimaryButton @click="equipToShirt">
        🎽 装备到 T 恤 →
      </PrimaryButton>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useDesignStore } from '@/stores/design'
import { aiService } from '@/services/aiService'
import { STYLES } from '@/utils/constants'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'

const router = useRouter()
const designStore = useDesignStore()

// Preview modal state
const showPreview = ref(false)
const previewImage = ref('')

const flow = computed(() => designStore.draft.flow || 'food')
const isImageFlow = computed(() => flow.value === 'image')
const results = computed(() => designStore.currentTask.results)

const selectedStyles = computed(() => designStore.draft.styles?.length ? designStore.draft.styles : designStore.draft.style ? [designStore.draft.style] : [])
const styleNameMap = computed(() => Object.fromEntries(STYLES.map(s => [s.id, { name: s.name, emoji: s.emoji }])))

// Currently selected image URL (not index)
const selectedImageUrl = ref('')

// Multi-style grouping: results are collected in order per style
const groupedResults = computed(() => {
  const groups: Array<{ styleId: string; styleName: string; emoji: string; images: Array<{ url: string; revisedPrompt?: string }> }> = []
  const resultsList = results.value
  const styles = selectedStyles.value

  if (styles.length === 0) return groups

  const IMAGES_PER_STYLE = 4 // seedream generates 4 per style
  styles.forEach(styleId => {
    const info = styleNameMap.value[styleId] || { name: styleId, emoji: '🎨' }
    const start = groups.length * IMAGES_PER_STYLE
    const end = start + IMAGES_PER_STYLE
    const images = resultsList.slice(start, end)
    if (images.length > 0) {
      groups.push({ styleId, styleName: info.name, emoji: info.emoji, images })
    }
  })
  return groups
})

const currentImage = computed(() => {
  if (isImageFlow.value && designStore.draft.uploadedImage) {
    return designStore.draft.uploadedImage
  }
  // Prefer selectedImageUrl; fallback to first result
  return selectedImageUrl.value || results.value[0]?.url || ''
})

function isImageSelected(url: string) {
  return selectedImageUrl.value === url
}

function selectImage(url: string) {
  selectedImageUrl.value = url
  // Sync store index
  const idx = results.value.findIndex(r => r.url === url)
  if (idx >= 0) designStore.selectResult(idx)
}

const historyImages = computed(() => designStore.historyImages || [])
const selectedHistoryIndex = ref(-1)
const isRemovingBg = ref(false)
const transparentFileInput = ref<HTMLInputElement | null>(null)

// Watch for new results and add to history
watch(() => results.value, (newResults) => {
  if (newResults.length > 0) {
    // Add all new images to history
    newResults.forEach(r => {
      const exists = historyImages.value.some(h => h.url === r.url)
      if (!exists) designStore.addToHistory(r.url)
    })
    // Default to first image if nothing selected
    if (!selectedImageUrl.value) {
      selectedImageUrl.value = newResults[0].url
    }
  }
}, { immediate: true })

// Watch for uploaded image in image flow
watch(() => designStore.draft.uploadedImage, (newImage) => {
  if (newImage && isImageFlow.value) {
    // Add uploaded image to history for image flow
    designStore.clearHistory()
    designStore.addToHistory(newImage)
  }
}, { immediate: true })

async function removeBackground() {
  const imageToProcess = selectedHistoryIndex.value >= 0 
    ? historyImages.value[selectedHistoryIndex.value]?.url 
    : currentImage.value
  
  if (!imageToProcess) return

  isRemovingBg.value = true
  try {
    showToast('正在抠图，请稍候...')
    const result = await aiService.removeBackground(imageToProcess)
    
    if (result.success && result.data) {
      // Handle both base64 and URL formats
      let imageUrl = result.data
      if (!imageUrl.startsWith('data:') && !imageUrl.startsWith('http')) {
        imageUrl = `data:image/png;base64,${imageUrl}`
      }
      
      // Update the current image with the processed one
      const resultIndex = results.value.findIndex(r => r.url === imageToProcess)
      if (resultIndex >= 0) {
        results.value[resultIndex].url = imageUrl
        designStore.selectResult(resultIndex)
      }
      
      // Add to history
      designStore.addToHistory(imageUrl)
      
      showToast('抠图完成！')
    } else {
      showToast(result.error || '抠图失败')
    }
  } catch (error) {
    console.error('Background removal failed:', error)
    showToast('抠图失败，请重试')
  } finally {
    isRemovingBg.value = false
  }
}

function selectFromHistory(index: number) {
  selectedHistoryIndex.value = index
  const url = historyImages.value[index]?.url
  if (url) {
    selectedImageUrl.value = url
    designStore.setSelectedPatternUrl(url)
  }
}

function deleteFromHistory(index: number) {
  designStore.deleteFromHistory(index)
  // Adjust selected index if needed
  if (selectedHistoryIndex.value >= historyImages.value.length) {
    selectedHistoryIndex.value = historyImages.value.length - 1
  }
  if (selectedHistoryIndex.value >= 0 && selectedHistoryIndex.value < results.value.length) {
    designStore.selectResult(selectedHistoryIndex.value)
  }
}

function openPreview(imgUrl: string) {
  previewImage.value = imgUrl
  showPreview.value = true
}

function closePreview() {
  showPreview.value = false
  previewImage.value = ''
}

function goBack() {
  if (isImageFlow.value) {
    router.push('/upload')
  } else {
    router.push('/style-select')
  }
}

function regenerate() {
  router.replace('/generating')
}

function equipToShirt() {
  const imageToUse = selectedHistoryIndex.value >= 0
    ? historyImages.value[selectedHistoryIndex.value]?.url
    : selectedImageUrl.value || currentImage.value

  if (imageToUse) {
    designStore.setSelectedPatternUrl(imageToUse)
    const resultIndex = results.value.findIndex(r => r.url === imageToUse)
    if (resultIndex >= 0) designStore.selectResult(resultIndex)
  }

  designStore.setCurrentStep(4)
  router.push('/clothing')
}

async function downloadImage() {
  const imageToDownload = selectedHistoryIndex.value >= 0
    ? historyImages.value[selectedHistoryIndex.value]?.url
    : currentImage.value

  if (!imageToDownload) {
    showToast('请先生成或选择一张图片')
    return
  }

  showToast('正在准备下载…')

  // 方式 1：fetch + blob（需要服务器支持 CORS）
  try {
    const resp = await fetch(imageToDownload, { mode: 'cors' })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const blob = await resp.blob()
    const blobUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = `pattern-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
    showToast('图片已下载')
    return
  } catch (err) {
    console.warn('[download] fetch+blob 失败，降级到新标签打开：', err)
  }

  // 方式 2：兜底 —— 新标签页打开图片，让用户"右键另存为"或长按保存
  try {
    const w = window.open(imageToDownload, '_blank', 'noopener,noreferrer')
    if (w) {
      showToast('请在新标签页右键"图片另存为"')
    } else {
      // 浏览器拦截弹窗，最后的兜底
      window.location.href = imageToDownload
      showToast('已开始下载，如果没反应请长按图片保存')
    }
  } catch (err) {
    console.error('[download] 全部兜底都失败：', err)
    showToast('下载失败，请稍后再试')
  }
}

function uploadTransparentImage() {
  transparentFileInput.value?.click()
}

function handleTransparentImageUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  
  // Validate file type
  if (!file.type.includes('png') && !file.type.includes('webp')) {
    showToast('请上传 PNG 或 WebP 透明背景图片')
    return
  }
  
  const reader = new FileReader()
  reader.onload = (ev) => {
    const newImageUrl = ev.target?.result as string
    
    // Update current result with the new transparent image
    const currentIdx = designStore.selectedResultIndex
    if (results.value.length > 0) {
      results.value[currentIdx > 0 ? currentIdx : 0].url = newImageUrl
    }
    
    // Add to history
    designStore.addToHistory(newImageUrl)
    showToast('透明底图片已上传！')
  }
  reader.readAsDataURL(file)
}
</script>

<style scoped>
.result-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 100px;
}

.page-content {
  padding-top: 14px;
}

.single-pattern {
  margin: 0 16px;
}

.pattern-container {
  position: relative;
  background: var(--d-soft-bg-radial);
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
}

.pattern-img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  display: block;
}

.history-section {
  margin-top: 16px;
}

.history-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--d-text-muted);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.history-scroll {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 8px;
  -webkit-overflow-scrolling: touch;
}

.history-scroll::-webkit-scrollbar {
  display: none;
}

.history-item {
  position: relative;
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid var(--d-border);
  transition: all 0.2s;
}

.history-item.active {
  border-color: var(--d-red);
  box-shadow: 0 0 0 2px var(--d-red-glow);
}

.history-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.history-check {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--d-grad);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: white;
  font-weight: bold;
}

.history-delete {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(74, 58, 53, 0.45);
  border: none;
  color: white;
  font-size: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.history-item:hover .history-delete {
  opacity: 1;
}

.pattern-actions {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-btn {
  flex: 1;
  min-width: 45%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 8px;
  border-radius: 12px;
  background: var(--d-card);
  border: 1.5px solid var(--d-border);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  color: var(--d-text);
  font-family: inherit;
  transition: all 0.2s;
}

.action-btn:hover:not(:disabled) {
  border-color: var(--d-red);
  color: var(--d-red);
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-btn.secondary {
  background: var(--d-bg);
}

.action-row {
  display: flex;
  justify-content: center;
  padding: 0 16px;
  margin-top: 20px;
}

.regen-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 10px 20px;
  border-radius: 12px;
  background: var(--d-card);
  border: 1.5px solid var(--d-border);
  cursor: pointer;
  font-size: 14px;
  color: var(--d-text-sub);
  font-weight: 700;
  font-family: inherit;
}

/* Style groups (multi-style result) */
.style-groups {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.style-group {}

.style-group-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.style-group-emoji {
  font-size: 14px;
}

.style-group-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--d-text-full);
}

.style-group-count {
  font-size: 11px;
  color: var(--d-text-sub);
  margin-left: 2px;
}

.style-group-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}

.style-group-scroll::-webkit-scrollbar {
  display: none;
}

.style-thumb {
  position: relative;
  flex-shrink: 0;
  width: 70px;
  height: 70px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  border: 2.5px solid var(--d-border);
  transition: all 0.2s;
}

.style-thumb.active {
  border-color: var(--d-red);
  box-shadow: 0 0 0 2.5px var(--d-red-glow);
}

.style-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-check {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--d-grad);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: white;
  font-weight: bold;
}

/* Preview Modal */
.preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(74, 58, 53, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.preview-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.preview-img {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 8px;
}

.preview-close {
  position: absolute;
  top: -40px;
  right: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-close:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
