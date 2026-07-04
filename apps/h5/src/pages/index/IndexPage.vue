<template>
  <div class="index-page">
    <!-- Header -->
    <div class="header">
      <div class="logo-section">
        <div class="logo-icon">
          <span class="logo-emoji">🎨</span>
        </div>
        <div class="logo-text">
          <h1 class="app-title">有画服饰工作室 <span class="title-deco">🌈</span></h1>
          <p class="app-subtitle">选择关卡，开始你的创作任务 ✨</p>
        </div>
        <button class="orders-btn" @click="goToOrders">
          <span class="orders-icon">📦</span>
          <span v-if="ordersCount > 0" class="orders-badge">{{ ordersCount }}</span>
        </button>
        <button class="user-btn" @click="handleUserClick" :title="authStore.displayName || '登录'">
          <span class="user-icon">{{ authStore.isLoggedIn ? '👤' : '🔑' }}</span>
          <span v-if="authStore.isLoggedIn" class="user-name">{{ shortName }}</span>
        </button>
      </div>
    </div>

    <!-- Section Label -->
    <div class="section-header">
      <span class="step-badge">第 1 步</span>
      <h2 class="section-title">🌟 选择创作关卡</h2>
    </div>

    <!-- Level Cards Grid (first 4) -->
    <div class="level-grid">
      <button
        v-for="(level, i) in levelConfigs.slice(0, 4)"
        :key="level.id"
        class="level-card"
        :class="{ active: selectedFlow === level.id }"
        :style="{ animationDelay: `${i * 0.06}s` }"
        @click="selectLevel(level.id)"
      >
        <div class="card-illustration">
          <IllustrationFood v-if="level.illustration === 'food'" />
          <IllustrationZodiac v-else-if="level.illustration === 'zodiac'" />
          <IllustrationPet v-else-if="level.illustration === 'pet'" />
          <IllustrationPortrait v-else-if="level.illustration === 'portrait'" />
          <IllustrationHot v-else-if="level.illustration === 'hot'" />
          <IllustrationImage v-else-if="level.illustration === 'image'" />
        </div>
        <div class="card-content">
          <span class="card-num">{{ level.num }}</span>
          <h3 class="card-name">{{ level.name }}</h3>
          <span class="card-tag">{{ level.tag }}</span>
        </div>
        <div v-if="selectedFlow === level.id" class="selected-check">
          <span class="check-icon">✓</span>
        </div>
      </button>
    </div>

    <!-- Full-width last card -->
    <div class="level-fullwidth">
      <button
        v-for="level in levelConfigs.slice(4)"
        :key="level.id"
        class="level-card-horizontal"
        :class="{ active: selectedFlow === level.id }"
        @click="selectLevel(level.id)"
      >
        <div class="card-illustration">
          <IllustrationHot />
        </div>
        <div class="card-content">
          <span class="card-num">{{ level.num }}</span>
          <h3 class="card-name">{{ level.name }}</h3>
          <p class="card-desc">{{ level.desc }}</p>
          <span class="card-tag">{{ level.tag }} · {{ level.tagLine }}</span>
        </div>
        <div v-if="selectedFlow === level.id" class="selected-check">
          <span class="check-icon">✓</span>
        </div>
      </button>
    </div>

    <BottomBar>
      <PrimaryButton :disabled="!selectedFlow" @click="startDesign">
        <template v-if="selectedFlow">
          🎮 进入「{{ selectedLevelConfig?.name }}」关卡
        </template>
        <template v-else>
          请选择一个关卡
        </template>
      </PrimaryButton>
    </BottomBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import { useOrdersStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import { LEVEL_CONFIG, type Flow } from '@/utils/constants'
import BottomBar from '@/components/BottomBar.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import IllustrationFood from '@/components/illustrations/IllustrationFood.vue'
import IllustrationZodiac from '@/components/illustrations/IllustrationZodiac.vue'
import IllustrationPet from '@/components/illustrations/IllustrationPet.vue'
import IllustrationPortrait from '@/components/illustrations/IllustrationPortrait.vue'
import IllustrationHot from '@/components/illustrations/IllustrationHot.vue'
import IllustrationImage from '@/components/illustrations/IllustrationImage.vue'

const router = useRouter()
const designStore = useDesignStore()
const ordersStore = useOrdersStore()
const authStore = useAuthStore()

const shortName = computed(() => {
  const name = authStore.displayName
  if (!name) return ''
  const at = name.indexOf('@')
  return at > 0 ? name.slice(0, at) : name
})

function handleUserClick() {
  if (authStore.isLoggedIn) {
    if (confirm(`退出登录（${authStore.displayName}）？`)) {
      authStore.logout()
    }
  } else {
    router.push('/login')
  }
}

const levelConfigs = LEVEL_CONFIG
const selectedFlow = ref<Flow | ''>(designStore.draft.flow as Flow || '')

const ordersCount = computed(() => ordersStore.getOrdersCount())

const selectedLevelConfig = computed(() => {
  return levelConfigs.find(l => l.id === selectedFlow.value)
})

function selectLevel(id: Flow) {
  selectedFlow.value = id
}

function startDesign() {
  if (!selectedFlow.value) return
  designStore.resetDraft()
  designStore.setFlow(selectedFlow.value)
  designStore.setCurrentStep(1)

  const firstPage = getFirstPage(selectedFlow.value)
  router.push(firstPage)
}

function getFirstPage(flow: Flow): string {
  switch (flow) {
    case 'food':
    case 'zodiac':
      return '/theme-select'
    case 'pet':
    case 'portrait':
      return '/upload'
    case 'hot':
      return '/style-select'
    case 'image':
      return '/upload'
    default:
      return '/theme-select'
  }
}

function goToOrders() {
  router.push('/orders')
}
</script>

<style scoped>
.index-page {
  min-height: 100vh;
  background: var(--d-bg);
  padding-bottom: 100px;
}

.header {
  background: var(--d-card);
  padding: 36px 16px 20px;
  border-bottom: 1px solid var(--d-border);
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--d-grad);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 0 var(--d-red-shadow), 0 8px 20px var(--d-red-glow);
}

.logo-emoji {
  font-size: 22px;
}

.title-deco {
  font-size: 18px;
  margin-left: 2px;
  display: inline-block;
  animation: float-wand 2.5s ease-in-out infinite;
}

.logo-text {
  flex: 1;
}

.orders-btn {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.orders-btn:hover {
  background: var(--d-card);
  border-color: var(--d-red);
}

.orders-icon {
  font-size: 20px;
}

.orders-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--d-grad);
  color: white;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 0 var(--d-red-shadow);
}

.user-btn {
  height: 44px;
  padding: 0 12px;
  margin-left: 8px;
  border-radius: 14px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s;
  max-width: 140px;
  overflow: hidden;
}

.user-btn:hover {
  background: var(--d-card);
  border-color: var(--d-red);
}

.user-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.user-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--d-text-full);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--d-text-full);
  margin: 0;
  line-height: 1;
}

.app-subtitle {
  font-size: 11px;
  color: var(--d-text-sub);
  margin: 3px 0 0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 16px 12px;
}

.step-badge {
  background: var(--d-grad);
  font-size: 10px;
  font-weight: 800;
  color: white;
  padding: 3px 10px;
  border-radius: 6px;
  letter-spacing: 1px;
  box-shadow: 0 3px 0 var(--d-red-shadow);
}

.section-title {
  font-size: 15px;
  font-weight: 800;
  color: var(--d-text-full);
  margin: 0;
}

.level-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 0 16px;
}

.level-card {
  background: var(--d-card);
  border: 2px solid var(--d-border);
  border-radius: 18px;
  padding: 0;
  cursor: pointer;
  text-align: left;
  overflow: hidden;
  position: relative;
  transition: all 0.2s;
  animation: card-pop 0.3s both;
}

.level-card.active {
  border-color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow), 0 6px 24px var(--d-red-glow);
}

.card-illustration {
  background: var(--d-soft-bg-radial);
  padding: 14px 8px 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
}

.card-illustration :deep(.illustration-svg) {
  width: 100%;
  height: 120px;
  display: block;
}

.card-content {
  padding: 10px 12px 14px;
}

.card-num {
  font-size: 10px;
  font-weight: 700;
  color: var(--d-text-muted);
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 3px;
}

.card-name {
  font-size: 15px;
  font-weight: 800;
  color: var(--d-text-full);
  margin: 0 0 6px;
}

.card-tag {
  display: inline-block;
  font-size: 9px;
  font-weight: 700;
  color: var(--d-text-muted);
  background: rgba(255, 255, 255, 0.06);
  padding: 3px 9px;
  border-radius: 20px;
  border: 1px solid var(--d-border);
}

.card-desc {
  font-size: 12px;
  color: var(--d-text-sub);
  margin: 0 0 10px;
}

.selected-check {
  position: absolute;
  top: -6px;
  left: -6px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--d-grad);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid var(--d-bg);
  box-shadow: 0 2px 8px var(--d-red-glow);
}

.check-icon {
  font-size: 10px;
  color: white;
  font-weight: bold;
}

.level-fullwidth {
  padding: 12px 16px 0;
}

.level-card-horizontal {
  width: 100%;
  background: var(--d-card);
  border: 2px solid var(--d-border);
  border-radius: 18px;
  padding: 0;
  cursor: pointer;
  overflow: hidden;
  box-sizing: border-box;
  display: flex;
  position: relative;
  transition: all 0.2s;
}

.level-card-horizontal.active {
  border-color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow), 0 6px 24px var(--d-red-glow);
}

.level-card-horizontal .card-illustration {
  width: 130px;
  flex-shrink: 0;
  padding: 16px 4px;
}

.level-card-horizontal .card-content {
  flex: 1;
  text-align: left;
  padding: 18px 16px;
}

.level-card-horizontal .card-name {
  font-size: 18px;
  font-family: 'Fredoka', sans-serif;
}

@keyframes card-pop {
  from { transform: scale(0.96); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>
