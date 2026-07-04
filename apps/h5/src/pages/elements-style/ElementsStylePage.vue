<template>
  <div class="elements-style-page">
    <PageHeader
      title="添加元素技能"
      :flow="flow"
      step="元素"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <div class="step-indicator">
        <span class="step-badge">{{ isPortraitOrPet ? '第 3 步' : '第 2 步' }}</span>
        <span class="step-desc">{{ isPortraitOrPet ? '确认元素，召唤图案' : '叠加元素，增强图案' }}</span>
      </div>
      <h2 class="page-title">{{ isPortraitOrPet ? '确认元素，召唤图案' : '给图案叠加哪些元素？' }}</h2>

      <!-- Uploaded image preview -->
      <Card v-if="uploadedImage" style="margin: 0 16px 12px; padding: 12px 14px; display: flex; align-items: center; gap: 12px;">
        <img :src="uploadedImage" alt="uploaded" class="uploaded-thumb" />
        <div>
          <div class="uploaded-label">主题照片已装备 ✓</div>
          <div class="uploaded-hint">AI 将以此为主体生成图案</div>
        </div>
      </Card>

      <!-- Elements selection (元素图案 - 所有人) -->
      <Card style="margin: 0 16px 12px; padding: 16px;">
        <div class="section-label">
          🎨 元素图案 <span class="label-hint">（单选，支持自定义）</span>
        </div>
        <div class="series-grid">
          <button
            v-for="el in SERIES_OPTIONS"
            :key="el.id"
            class="series-item"
            :class="{ active: selectedSeries === el.id }"
            @click="selectSeries(el)"
          >
            <span class="series-emoji">{{ el.emoji }}</span>
            <span class="series-name">{{ el.name }}</span>
          </button>
        </div>

        <!-- Custom element prompt input (所有人都有) -->
        <div class="custom-series-section">
          <div class="custom-series-header" @click="showCustomInput = !showCustomInput">
            <span class="custom-label">✏️ 自定义元素</span>
            <span class="custom-toggle">{{ showCustomInput ? '收起' : '展开' }}</span>
          </div>
          <div v-if="showCustomInput" class="custom-input-area">
            <textarea
              v-model="customSeriesText"
              class="textarea-input"
              placeholder="输入自定义元素描述，例如：主体手持棒棒糖、戴着墨镜、站在海边..."
              rows="3"
            ></textarea>
            <!-- Save button only for pet/portrait -->
            <div v-if="isPortraitOrPet" class="custom-actions">
              <button class="save-series-btn" @click="saveSeriesPrompt">
                💾 保存此提示词
              </button>
            </div>
          </div>
        </div>

        <!-- Saved series prompts (仅宠物/人像) -->
        <div v-if="isPortraitOrPet && savedSeriesPrompts.length > 0" class="saved-prompts-section">
          <div class="saved-label">已保存的提示词</div>
          <div class="saved-prompt-list">
            <div
              v-for="(item, idx) in savedSeriesPrompts"
              :key="idx"
              class="saved-prompt-item"
              :class="{ active: savedSeriesSelectedIdx === idx }"
              @click="useSavedPrompt(idx)"
            >
              <span class="saved-emoji">{{ item.emoji }}</span>
              <span class="saved-text">{{ item.prompt }}</span>
              <button class="delete-prompt-btn" @click.stop="deleteSavedPrompt(idx)">×</button>
            </div>
          </div>
        </div>
      </Card>

      <!-- Custom text -->
      <Card style="margin: 0 16px; padding: 16px;">
        <div style="margin-bottom: 14px;">
          <div class="section-label">✏️ 图案文字 <span class="label-hint">（选填）</span></div>
          <input
            v-model="customText"
            type="text"
            class="text-input"
            placeholder="例如：Max、我家猫猫、Lucky"
          />
        </div>
        <div class="section-label">💬 额外说明 <span class="label-hint">（选填）</span></div>
        <textarea
          v-model="extraPrompt"
          class="textarea-input"
          placeholder="例如：橘猫，圆脸大眼，卡通风格"
          rows="3"
        ></textarea>
      </Card>

      <!-- API Provider Selection -->
      <Card style="margin: 0 16px; padding: 16px;">
        <div class="section-label">🔧 召唤方式</div>
        <div class="api-options">
          <button
            class="api-item"
            :class="{ active: selectedApi === 'seedream' }"
            @click="selectedApi = 'seedream'"
          >
            <div class="api-icon">🌟</div>
            <div class="api-info">
              <div class="api-name">设计师梦梦</div>
              <div class="api-desc">速度快，风格稳定</div>
            </div>
            <div class="api-check" :class="{ active: selectedApi === 'seedream' }">
              <span v-if="selectedApi === 'seedream'">✓</span>
            </div>
          </button>
          <button
            class="api-item"
            :class="{ active: selectedApi === 'apimart' }"
            @click="selectedApi = 'apimart'"
          >
            <div class="api-icon">🤖</div>
            <div class="api-info">
              <div class="api-name">设计师中中</div>
              <div class="api-desc">支持图生图，效果更真实</div>
            </div>
            <div class="api-check" :class="{ active: selectedApi === 'apimart' }">
              <span v-if="selectedApi === 'apimart'">✓</span>
            </div>
          </button>
        </div>
      </Card>
    </div>

    <BottomBar>
      <PrimaryButton @click="goNext">
        {{ isPortraitOrPet ? '✨ 召唤图案' : '✨ 下一步' }}
      </PrimaryButton>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import Card from '@/components/Card.vue'

const router = useRouter()
const designStore = useDesignStore()

const flow = computed(() => designStore.draft.flow || 'pet')
const uploadedImage = computed(() => designStore.draft.uploadedImage || '')
// 宠物和人像流程，或未设置 flow 但有上传图片时也显示
const isPortraitOrPet = computed(() => {
  const currentFlow = flow.value
  return currentFlow === 'pet' || currentFlow === 'portrait' || (!currentFlow && uploadedImage.value)
})

// Series options for portrait/pet
const SERIES_OPTIONS = [
  { id: 'transport', name: '交通工具', emoji: '🚗', prompt: '主体坐在/站在交通工具上，如汽车、摩托车、自行车、飞机等' },
  { id: 'holiday', name: '节日氛围', emoji: '🎉', prompt: '融入节日元素，如圣诞树、生日蛋糕、万圣节、南瓜、礼物盒等' },
  { id: 'dreamy', name: '梦幻特效', emoji: '✨', prompt: '添加星星、光晕、彩虹、泡泡、爱心等梦幻装饰元素' },
  { id: 'food', name: '食物元素', emoji: '🍕', prompt: '主体手持或围绕食物元素，如披萨、冰淇淋、饮料、甜甜圈等' },
  { id: 'nature', name: '自然风景', emoji: '🌸', prompt: '融入自然元素，如花草树木、山水、天空、云朵等背景' },
  { id: 'sporty', name: '运动风', emoji: '⚽', prompt: '添加运动元素，如球类、运动器材、运动服装等' },
]

interface SavedSeriesPrompt {
  emoji: string
  prompt: string
}

const selectedSeries = ref<string>('')
const customSeriesText = ref('')
const showCustomInput = ref(false)
const savedSeriesPrompts = ref<SavedSeriesPrompt[]>([])
const savedSeriesSelectedIdx = ref<number>(-1)
const selectedApi = ref<'seedream' | 'apimart'>(designStore.draft.apiProvider || 'apimart')

const customText = ref(designStore.draft.customText || '')
const extraPrompt = ref(designStore.draft.extraPrompt || '')

// Load saved prompts from localStorage
onMounted(() => {
  const saved = localStorage.getItem('seriesPrompts')
  if (saved) {
    try {
      savedSeriesPrompts.value = JSON.parse(saved)
    } catch (e) {
      console.error('Failed to parse saved prompts:', e)
    }
  }
  // Load existing series prompt
  if (designStore.draft.seriesPrompt) {
    customSeriesText.value = designStore.draft.seriesPrompt
    selectedSeries.value = '__custom__'
  }
})

function selectSeries(el: typeof SERIES_OPTIONS[0]) {
  selectedSeries.value = el.id
  customSeriesText.value = el.prompt
  savedSeriesSelectedIdx.value = -1
}

function saveSeriesPrompt() {
  if (!customSeriesText.value.trim()) return
  const newPrompt: SavedSeriesPrompt = {
    emoji: '📝',
    prompt: customSeriesText.value.trim()
  }
  savedSeriesPrompts.value.push(newPrompt)
  localStorage.setItem('seriesPrompts', JSON.stringify(savedSeriesPrompts.value))
  savedSeriesSelectedIdx.value = savedSeriesPrompts.value.length - 1
  showCustomInput.value = false
}

function useSavedPrompt(idx: number) {
  savedSeriesSelectedIdx.value = idx
  customSeriesText.value = savedSeriesPrompts.value[idx].prompt
  selectedSeries.value = '__saved__'
}

function deleteSavedPrompt(idx: number) {
  savedSeriesPrompts.value.splice(idx, 1)
  localStorage.setItem('seriesPrompts', JSON.stringify(savedSeriesPrompts.value))
  if (savedSeriesSelectedIdx.value === idx) {
    savedSeriesSelectedIdx.value = -1
  } else if (savedSeriesSelectedIdx.value > idx) {
    savedSeriesSelectedIdx.value--
  }
}

function goBack() {
  router.push('/upload')
}

function goNext() {
  const seriesText = customSeriesText.value || (selectedSeries.value ? SERIES_OPTIONS.find(s => s.id === selectedSeries.value)?.prompt : '')
  // 确保 flow 被保存到 store，避免 GeneratingPage 读取不到
  if (!designStore.draft.flow && uploadedImage.value) {
    designStore.setFlow('pet')
  }
  designStore.setCustomText(customText.value)
  designStore.setExtraPrompt(extraPrompt.value)
  designStore.setSeriesPrompt(seriesText)
  designStore.setApiProvider(selectedApi.value)
  // pet/portrait 流程当前页面没有让用户选风格，且 prompt 生成（generatePortraitPetPrompt）也不依赖 style 字段，
  // 所以这里不设置 style，让 GeneratingPage 自己处理空 styles 的 fallback，避免误传 styleId 干扰调试
  if (isPortraitOrPet.value) {
    router.push('/generating')
  } else {
    router.push('/style-select')
  }
}
</script>

<style scoped>
.elements-style-page {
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

.uploaded-thumb {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  object-fit: cover;
}

.uploaded-label {
  font-size: 13px;
  font-weight: 800;
  color: var(--d-text-full);
}

.uploaded-hint {
  font-size: 12px;
  color: var(--d-text-sub);
  margin-top: 1px;
}

.section-label {
  font-size: 10px;
  font-weight: 800;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 10px;
}

.label-hint {
  text-transform: none;
  font-weight: 400;
  color: var(--d-text-muted);
  font-size: 11px;
  letter-spacing: 0;
}

/* Series options styles */
.series-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 14px;
}

.series-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: 10px;
  border: 2px solid var(--d-border);
  background: var(--d-input);
  cursor: pointer;
  transition: all 0.15s;
}

.series-item.active {
  border-color: var(--d-red);
  background: var(--d-pink-10);
}

.series-emoji {
  font-size: 20px;
}

.series-name {
  font-size: 11px;
  font-weight: 700;
  color: var(--d-text-full);
}

.series-item.active .series-name {
  color: var(--d-red);
}

/* Custom series section */
.custom-series-section {
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--d-border);
}

.custom-series-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  padding: 8px 0;
}

.custom-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--d-text-full);
}

.custom-toggle {
  font-size: 11px;
  color: var(--d-red);
  font-weight: 600;
}

.custom-input-area {
  margin-top: 10px;
}

.custom-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.save-series-btn {
  padding: 8px 14px;
  border-radius: 8px;
  border: none;
  background: var(--d-grad);
  color: white;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

/* Saved prompts section */
.saved-prompts-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--d-border);
}

.saved-label {
  font-size: 10px;
  font-weight: 800;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
}

.saved-prompt-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.saved-prompt-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 2px solid var(--d-border);
  background: var(--d-input);
  cursor: pointer;
  transition: all 0.15s;
}

.saved-prompt-item.active {
  border-color: var(--d-red);
  background: var(--d-pink-08);
}

.saved-emoji {
  font-size: 16px;
  flex-shrink: 0;
}

.saved-text {
  flex: 1;
  font-size: 12px;
  color: var(--d-text-full);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-prompt-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: none;
  background: var(--d-pink-15);
  color: var(--d-red);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}

.text-input,
.textarea-input {
  width: 100%;
  padding: 13px 14px;
  border-radius: 12px;
  border: 2px solid var(--d-border);
  font-size: 14px;
  color: var(--d-text-full);
  background: var(--d-input);
  outline: none;
  box-sizing: border-box;
  transition: all 0.2s;
}

.text-input:focus,
.textarea-input:focus {
  border-color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.textarea-input {
  resize: none;
}

/* API Provider Selection */
.api-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.api-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border-radius: 13px;
  border: 2px solid var(--d-border);
  background: var(--d-input);
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;
}

.api-item.active {
  border-color: var(--d-red);
  background: var(--d-pink-10);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.api-icon {
  font-size: 22px;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--d-bg);
  border-radius: 12px;
  border: 1.5px solid var(--d-border);
}

.api-item.active .api-icon {
  background: var(--d-pink-10);
  border-color: var(--d-pink-30);
}

.api-info {
  flex: 1;
}

.api-name {
  font-size: 14px;
  font-weight: 800;
  color: var(--d-text-full);
}

.api-item.active .api-name {
  color: var(--d-red);
}

.api-desc {
  font-size: 11px;
  color: var(--d-text-sub);
  margin-top: 1px;
}

.api-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2.5px solid var(--d-border);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.api-check.active {
  border-color: var(--d-red);
  background: var(--d-grad);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.api-check span {
  font-size: 11px;
  color: white;
  font-weight: bold;
}
</style>
