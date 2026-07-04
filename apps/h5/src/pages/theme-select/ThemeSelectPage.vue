<template>
  <div class="theme-select-page">
    <PageHeader
      :title="pageTitle"
      :flow="flow"
      :step="currentStep"
      :show-back="true"
      @back="goBack"
    />

    <div class="page-content">
      <!-- Step indicator -->
      <div class="step-indicator">
        <span class="step-badge">第 1 步</span>
        <span class="step-desc">{{ stepDesc }}</span>
      </div>
      <h2 class="page-title">{{ pageTitle }}</h2>

      <!-- Food selection -->
      <template v-if="flow === 'food'">
        <Card style="margin: 16px; padding: 16px;">
          <div class="section-label">🎒 道具库</div>
          <div class="food-grid">
            <GlowChip
              v-for="food in FOODS"
              :key="food"
              :active="selectedFood === food && !customFood"
              @click="selectFood(food)"
            >
              {{ food }}
            </GlowChip>
          </div>
          <div class="divider"></div>
          <div class="section-label">✏️ 自定义道具</div>
          <div class="custom-input">
            <input
              v-model="customFood"
              type="text"
              placeholder="输入食物名称，例如：草莓蛋糕"
              @input="selectedFood = ''"
            />
          </div>
        </Card>

        <div v-if="chosenFood" class="selected-info">
          <span class="check-icon">✓</span>
          <span>已装备道具：{{ chosenFood }}</span>
        </div>
      </template>

      <!-- Zodiac/Animal selection -->
      <template v-else-if="flow === 'zodiac'">
        <div class="step-indicator" style="margin: 16px;">
          <span class="step-badge">第 1 步</span>
          <span class="step-desc">选择可爱动物</span>
        </div>
        <h2 class="page-title" style="padding: 0 16px; margin-bottom: 14px;">选一个你喜欢的动物吧！</h2>

        <div class="zodiac-grid">
          <button
            v-for="z in ZODIACS"
            :key="z.id"
            class="zodiac-item"
            :class="{ active: selectedZodiac?.id === z.id && !customAnimal }"
            @click="selectZodiac(z)"
          >
            <span class="zodiac-emoji">{{ z.emoji }}</span>
            <span class="zodiac-name">{{ z.name }}</span>
            <div v-if="selectedZodiac?.id === z.id && !customAnimal" class="zodiac-check">
              <span>✓</span>
            </div>
          </button>
        </div>

        <Card style="margin: 16px; padding: 16px;">
          <div class="section-label">✏️ 自定义动物</div>
          <div class="custom-input">
            <input
              v-model="customAnimal"
              type="text"
              placeholder="输入动物名称，例如：小熊、小狐狸"
              @input="selectedZodiac = null"
            />
          </div>
        </Card>

        <div v-if="chosenAnimal" class="selected-info">
          <span class="check-icon">✓</span>
          <span>已装备动物：{{ chosenAnimal }}</span>
        </div>
      </template>
    </div>

    <BottomBar>
      <PrimaryButton :disabled="!canContinue" @click="goNext">
        <template v-if="nextBtnText">{{ nextBtnText }}</template>
        <template v-else>请选择</template>
      </PrimaryButton>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import { FOODS, ZODIACS } from '@/utils/constants'
import PageHeader from '@/components/PageHeader.vue'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import Card from '@/components/Card.vue'
import GlowChip from '@/components/GlowChip.vue'

const router = useRouter()
const designStore = useDesignStore()

const flow = computed(() => designStore.draft.flow || 'food')

// Food state
const selectedFood = ref(designStore.draft.theme || '')
const customFood = ref('')
const chosenFood = computed(() => customFood.value.trim() || selectedFood.value)

function selectFood(food: string) {
  selectedFood.value = food
  customFood.value = ''
}

// Zodiac state
const selectedZodiac = ref<{ id: string; name: string; emoji: string } | null>(
  designStore.draft.theme && !['龙', '虎', '兔', '蛇', '马', '羊', '猴', '鸡', '狗', '猪', '鼠', '牛'].includes(designStore.draft.theme)
    ? null
    : designStore.draft.theme 
      ? ZODIACS.find(z => z.name === designStore.draft.theme) || { id: '', name: designStore.draft.theme, emoji: '🐾' }
      : null
)
const customAnimal = ref('')
const chosenAnimal = computed(() => customAnimal.value.trim() || selectedZodiac.value?.name || '')

function selectZodiac(z: { id: string; name: string; emoji: string }) {
  selectedZodiac.value = z
  customAnimal.value = ''
}

// Dynamic content
const pageTitle = computed(() => {
  if (flow.value === 'zodiac') return '选择你的动物'
  return '选择灵感道具'
})

const stepDesc = computed(() => {
  if (flow.value === 'zodiac') return '选择可爱动物'
  return '选择你的灵感道具'
})

const currentStep = computed(() => {
  if (flow.value === 'zodiac') return '动物'
  return '道具'
})

const nextBtnText = computed(() => {
  if (flow.value === 'zodiac' && chosenAnimal.value) {
    return `已选「${chosenAnimal.value}」，选择风格 →`
  }
  if (flow.value === 'food' && chosenFood.value) {
    return '下一关：选择风格技能 →'
  }
  return null
})

const canContinue = computed(() => {
  if (flow.value === 'zodiac') return !!chosenAnimal.value
  return !!chosenFood.value
})

function goBack() {
  router.push('/')
}

function goNext() {
  if (flow.value === 'zodiac' && chosenAnimal.value) {
    designStore.setTheme(chosenAnimal.value)
    router.push('/style-select')
  } else if (flow.value === 'food' && chosenFood.value) {
    designStore.setTheme(chosenFood.value)
    router.push('/style-select')
  }
}
</script>

<style scoped>
.theme-select-page {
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

.section-label {
  font-size: 10px;
  font-weight: 800;
  color: var(--d-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 10px;
}

.food-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.divider {
  border-top: 1px solid var(--d-border);
  margin: 14px 0;
}

.custom-input input {
  width: 100%;
  padding: 13px 14px;
  border-radius: 12px;
  border: 2px solid var(--d-border);
  font-size: 14px;
  color: var(--d-text-full);
  background: var(--d-input);
  outline: none;
  box-sizing: border-box;
}

.custom-input input:focus {
  border-color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.selected-info {
  margin: 0 16px;
  padding: 12px 14px;
  background: var(--d-pink-10);
  border-radius: 12px;
  border: 1.5px solid var(--d-pink-30);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--d-red);
  font-weight: 800;
}

.check-icon {
  font-weight: bold;
}

.zodiac-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 0 16px;
}

.zodiac-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 8px 11px;
  border-radius: 14px;
  border: 2px solid var(--d-border);
  background: var(--d-input);
  cursor: pointer;
  transition: all 0.15s;
  position: relative;
}

.zodiac-item.active {
  border-color: var(--d-red);
  background: var(--d-pink-12);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}

.zodiac-emoji {
  font-size: 30px;
  line-height: 1;
  margin-bottom: 6px;
}

.zodiac-name {
  font-size: 13px;
  font-weight: 800;
  color: var(--d-text-full);
}

.zodiac-item.active .zodiac-name {
  color: var(--d-red);
}

.zodiac-check {
  position: absolute;
  top: -5px;
  right: -5px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--d-grad);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--d-bg);
}

.zodiac-check span {
  font-size: 8px;
  color: white;
  font-weight: bold;
}
</style>
