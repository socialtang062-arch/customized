<template>
  <div class="style-select-page">
    <PageHeader
      title="选择风格技能"
      :flow="flow"
      :step="currentStep"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <div class="step-indicator">
        <span class="step-badge">{{ stepBadgeText }}</span>
        <span class="step-desc">选择图案风格技能</span>
      </div>
      <h2 class="page-title">图案用什么风格？</h2>

      <!-- Theme badge -->
      <div v-if="themeName" class="theme-equipped">
        <span class="theme-label">已装备道具</span>
        <span class="theme-badge">{{ themeName }}</span>
      </div>

      <!-- Custom text -->
      <Card style="margin: 0 16px 12px; padding: 16px;">
        <div class="section-label">✏️ 图案文字 <span class="label-hint">（选填）</span></div>
        <input
          v-model="customText"
          type="text"
          class="text-input"
          placeholder="例如：Luna、吃货、Happy Day"
        />
      </Card>

      <!-- Style list -->
      <Card style="margin: 0 16px 12px; padding: 16px;">
        <div class="section-label">🛡️ 风格技能库</div>
        <div class="styles-list">
          <button
            v-for="s in STYLES"
            :key="s.id"
            class="style-item"
            :class="{ active: selectedStyles.includes(s.id) }"
            @click="toggleStyle(s.id)"
          >
            <div class="style-icon">{{ s.emoji }}</div>
            <div class="style-info">
              <div class="style-name">{{ s.name }}</div>
              <div class="style-desc">{{ s.desc }}</div>
            </div>
            <div class="style-check" :class="{ active: selectedStyles.includes(s.id) }">
              <span v-if="selectedStyles.includes(s.id)">✓</span>
            </div>
          </button>
        </div>
      </Card>

      <!-- Extra prompt -->
      <Card style="margin: 0 16px; padding: 16px;">
        <div class="section-label">💬 额外说明 <span class="label-hint">（选填）</span></div>
        <textarea
          v-model="extraPrompt"
          class="textarea-input"
          placeholder="构图方式，元素内容，背景颜色，主体表情等\n例如：加入符合食物的配料和装饰在旁边并且用箭头指示"
          rows="3"
        ></textarea>
      </Card>

      <!-- API Provider Selection -->
      <Card style="margin: 12px 16px; padding: 16px;">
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
              <div class="api-desc">速度快，适合食物/生肖/热点</div>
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
              <div class="api-desc">支持更多创意风格</div>
            </div>
            <div class="api-check" :class="{ active: selectedApi === 'apimart' }">
              <span v-if="selectedApi === 'apimart'">✓</span>
            </div>
          </button>
        </div>
      </Card>
    </div>

    <BottomBar>
      <PrimaryButton :disabled="selectedStyles.length === 0" @click="goNext">
        <template v-if="selectedStyles.length === 1">✨ 召唤图案 →</template>
        <template v-else-if="selectedStyles.length > 1">✨ 召唤 {{ selectedStyles.length }} 种图案 →</template>
        <template v-else>请选择风格技能</template>
      </PrimaryButton>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import { STYLES } from '@/utils/constants'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import Card from '@/components/Card.vue'

const router = useRouter()
const designStore = useDesignStore()

const flow = computed(() => designStore.draft.flow || 'food')
const themeName = computed(() => designStore.draft.theme || '')

const selectedStyles = ref<string[]>(designStore.draft.styles?.length ? designStore.draft.styles : designStore.draft.style ? [designStore.draft.style] : [])
const customText = ref(designStore.draft.customText || '')
const extraPrompt = ref(designStore.draft.extraPrompt || '')
const selectedApi = ref<'seedream' | 'apimart'>(designStore.draft.apiProvider || 'seedream')

const stepBadgeText = computed(() => {
  if (flow.value === 'hot') return '第 1 步'
  return '第 2 步'
})

const currentStep = computed(() => {
  if (flow.value === 'hot') return '技能'
  return '技能'
})

function goBack() {
  if (flow.value === 'food' || flow.value === 'zodiac') {
    router.push('/theme-select')
  } else if (flow.value === 'hot') {
    router.push('/')
  } else {
    router.push('/elements-style')
  }
}

function toggleStyle(styleId: string) {
  const idx = selectedStyles.value.indexOf(styleId)
  if (idx >= 0) {
    selectedStyles.value.splice(idx, 1)
  } else {
    selectedStyles.value.push(styleId)
  }
}

function goNext() {
  if (selectedStyles.value.length === 0) return
  designStore.setStyles(selectedStyles.value)
  designStore.setCustomText(customText.value)
  designStore.setExtraPrompt(extraPrompt.value)
  designStore.setApiProvider(selectedApi.value)
  designStore.setCurrentStep(3)
  router.push('/generating')
}
</script>

<style scoped>
.style-select-page {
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
  margin: 0 0 8px;
  padding: 0 16px;
}

.theme-equipped {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  margin-bottom: 14px;
}

.theme-label {
  font-size: 12px;
  color: var(--d-text-sub);
}

.theme-badge {
  padding: 3px 10px;
  border-radius: 20px;
  background: var(--d-pink-10);
  color: var(--d-red);
  font-weight: 800;
  font-size: 13px;
  border: 1px solid var(--d-pink-25);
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

.styles-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.style-item {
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

.style-item.active {
  border-color: var(--d-red);
  background: var(--d-pink-10);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.style-icon {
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

.style-item.active .style-icon {
  background: var(--d-pink-10);
  border-color: var(--d-pink-30);
}

.style-info {
  flex: 1;
}

.style-name {
  font-size: 14px;
  font-weight: 800;
  color: var(--d-text-full);
}

.style-item.active .style-name {
  color: var(--d-red);
}

.style-desc {
  font-size: 11px;
  color: var(--d-text-sub);
  margin-top: 1px;
}

.style-check {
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

.style-check.active {
  border-color: var(--d-red);
  background: var(--d-grad);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.style-check span {
  font-size: 11px;
  color: white;
  font-weight: bold;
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
