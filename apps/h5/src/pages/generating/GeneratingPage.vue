<template>
  <div class="generating-page">
    <div class="magic-animation">
      <div class="pulse-ring"></div>
      <div class="orbit-ring orbit-1"></div>
      <div class="orbit-ring orbit-2"></div>
      <div class="orbit-ring orbit-3"></div>
      <div class="wand-container">
        <span class="wand-emoji">🪄</span>
      </div>
    </div>

    <h2 class="generating-title">{{ genTitle }}</h2>

    <div class="status-badge">
      <span class="sparkle-icon">✨</span>
      {{ genSubtitle }}
    </div>

    <!-- Steps -->
    <div class="steps-container">
      <div
        v-for="(step, i) in GEN_STEPS"
        :key="step"
        class="step-item"
        :class="{ done: genStep > i, active: genStep === i }"
      >
        <div class="step-dot">
          <span v-if="genStep > i" class="check">✓</span>
          <span v-else-if="genStep === i" class="dot-pulse"></span>
          <span v-else class="step-num">{{ i + 1 }}</span>
        </div>
        <span class="step-text">{{ step }}</span>
        <span v-if="genStep > i" class="done-badge">✓ 完成</span>
      </div>
    </div>

    <div class="hint-text">大约需要 10–30 秒</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showDialog } from 'vant'
import { useDesignStore } from '@/stores/design'
import { aiService, SEEDREAM_API_KEY } from '@/services/aiService'
import { AI_API_KEY } from '@/services/aiService'
import { GEN_STEPS, STYLES } from '@/utils/constants'

const router = useRouter()
const designStore = useDesignStore()

// 判断是否为 pet/portrait 流程（上传了图片的）
const uploadedImage = computed(() => designStore.draft.uploadedImage || '')
// 保持与 ElementsStylePage 一致的默认值逻辑
const flow = computed(() => designStore.draft.flow || 'pet')
const isPortraitOrPetFlow = computed(() =>
  flow.value === 'pet' || flow.value === 'portrait'
)

// 根据用户选择的 API 提供商或默认逻辑决定使用哪个 API
const apiProvider = computed(() => {
  // 如果用户明确选择了 API，提供商使用用户选择
  if (designStore.draft.apiProvider) {
    return designStore.draft.apiProvider
  }
  // 默认：pet/portrait 用 apimart，其他用 seedream
  return isPortraitOrPetFlow.value ? 'apimart' : 'seedream'
})
const isSeedreamFlow = computed(() => apiProvider.value === 'seedream')

// pet/portrait 流程不依赖 style（generatePortraitPetPrompt 自己组提示词），所以放一个空字符串占位让 for 循环能跑一次
const selectedStyles = computed(() => {
  if (designStore.draft.styles?.length) return designStore.draft.styles
  if (designStore.draft.style) return [designStore.draft.style]
  if (isPortraitOrPetFlow.value) return [''] // 占位，循环里 prompt 生成器不依赖 styleId
  return []
})
const styleNameMap = computed(() => Object.fromEntries(STYLES.map(s => [s.id, s.name])))

const genTitle = computed(() => {
  if (selectedStyles.value.length > 1) {
    return `AI 召唤图案中… (${currentStyleIndex.value + 1}/${totalStyles.value})`
  }
  return 'AI 召唤图案中…'
})

const genSubtitle = computed(() => {
  if (selectedStyles.value.length > 1) {
    return `正在召唤「${currentStyleName.value}」风格`
  }
  return '正在为你定制专属图案'
})

const genStep = ref(0)
const currentStyleIndex = ref(0)
const totalStyles = ref(1)
const currentStyleName = ref('')

let timers: ReturnType<typeof setTimeout>[] = []

onMounted(() => {
  startGeneration()
})

onUnmounted(() => {
  timers.forEach(clearTimeout)
})

async function startGeneration() {
  const styles = selectedStyles.value
  totalStyles.value = styles.length

  // Animate steps once
  GEN_STEPS.forEach((_, i) => {
    timers.push(setTimeout(() => {
      genStep.value = i + 1
    }, (i + 1) * 1700))
  })

  // Initialize task
  designStore.startGeneration(`multi-${Date.now()}`)

  try {
    // Collect all results across styles
    const allImages: Array<{ url: string; revisedPrompt?: string }> = []

    for (let i = 0; i < styles.length; i++) {
      currentStyleIndex.value = i
      currentStyleName.value = styleNameMap.value[styles[i]] || styles[i]

      const styleId = styles[i]
      const isLastStyle = i === styles.length - 1

      if (isSeedreamFlow.value) {
        const seedreamPrompt = designStore.generateSeedreamPrompt(styleId)
        console.log(`[风格 ${i + 1}/${styles.length}] 风格ID:`, styleId)
        console.log(`[风格 ${i + 1}/${styles.length}] Seedream 提示词:`, seedreamPrompt)
        console.log(`[风格 ${i + 1}/${styles.length}] Seedream API Key:`, SEEDREAM_API_KEY ? '已配置' : '未配置')

        const result = await aiService.generateImageWithSeedream(seedreamPrompt, 4)

        if (result.status === 'completed' && result.images?.length) {
          allImages.push(...result.images.map(img => ({ url: img.url, revisedPrompt: img.revised_prompt })))
          if (isLastStyle) {
            designStore.currentTask.results.push(...allImages)
            designStore.currentTask.status = 'completed'
            genStep.value = GEN_STEPS.length
            setTimeout(() => router.replace('/result'), 800)
          }
        } else if (result.status === 'failed') {
          designStore.currentTask.status = 'failed'
          designStore.currentTask.error = result.error
          showDialog({ title: '生成失败', message: result.error || '生成失败，请重试', confirmButtonText: '返回' })
            .then(() => router.replace('/style-select'))
          return
        } else if (result.status === 'processing' && result.id) {
          const finalResult = await pollSeedreamOnce(result.id)
          if (finalResult.status === 'completed' && finalResult.images?.length) {
            allImages.push(...finalResult.images.map(img => ({ url: img.url, revisedPrompt: img.revised_prompt })))
          } else if (finalResult.status === 'failed') {
            designStore.currentTask.status = 'failed'
            designStore.currentTask.error = finalResult.error
            showDialog({ title: '生成失败', message: finalResult.error || '生成失败，请重试', confirmButtonText: '返回' })
              .then(() => router.replace('/style-select'))
            return
          }
          if (isLastStyle) {
            designStore.currentTask.results.push(...allImages)
            designStore.currentTask.status = 'completed'
            genStep.value = GEN_STEPS.length
            setTimeout(() => router.replace('/result'), 800)
          }
        }
      } else {
        // apimart API
        const prompt = isPortraitOrPetFlow.value
          ? designStore.generatePortraitPetPrompt()
          : designStore.generateSeedreamPrompt(styleId)
        console.log(`[风格 ${i + 1}/${styles.length}] 风格ID:`, styleId)
        console.log(`[风格 ${i + 1}/${styles.length}] apimart 提示词:`, prompt)
        console.log(`[风格 ${i + 1}/${styles.length}] 上传图片:`, uploadedImage.value ? '有' : '无')
        console.log(`[风格 ${i + 1}/${styles.length}] API Key:`, AI_API_KEY ? '已配置' : '未配置')

        const result = await aiService.generateImage({
          prompt,
          n: 1,
          size: '1:1',
          resolution: '1k',
          imageUrl: uploadedImage.value || undefined,
        })

        if (result.status === 'completed' && result.images?.length) {
          allImages.push(...result.images.map(img => ({ url: img.url, revisedPrompt: img.revised_prompt })))
          if (isLastStyle) {
            designStore.currentTask.results.push(...allImages)
            designStore.currentTask.status = 'completed'
            genStep.value = GEN_STEPS.length
            setTimeout(() => router.replace('/result'), 800)
          }
        } else if (result.status === 'failed') {
          designStore.currentTask.status = 'failed'
          designStore.currentTask.error = result.error
          showDialog({ title: '生成失败', message: result.error || '生成失败，请重试', confirmButtonText: '返回' })
            .then(() => router.replace('/style-select'))
          return
        } else if (result.status === 'processing' && result.id) {
          const finalResult = await pollApimartOnce(result.id)
          if (finalResult.status === 'completed' && finalResult.images?.length) {
            allImages.push(...finalResult.images.map(img => ({ url: img.url, revisedPrompt: img.revised_prompt })))
          } else if (finalResult.status === 'failed') {
            designStore.currentTask.status = 'failed'
            designStore.currentTask.error = finalResult.error
            showDialog({ title: '生成失败', message: finalResult.error || '生成失败，请重试', confirmButtonText: '返回' })
              .then(() => router.replace('/style-select'))
            return
          }
          if (isLastStyle) {
            designStore.currentTask.results.push(...allImages)
            designStore.currentTask.status = 'completed'
            genStep.value = GEN_STEPS.length
            setTimeout(() => router.replace('/result'), 800)
          }
        }
      }
    }
  } catch (error) {
    console.error('生成错误:', error)
    showDialog({
      title: '生成失败',
      message: error instanceof Error ? error.message : '生成失败，请重试',
      confirmButtonText: '返回',
      showCancelButton: true,
      cancelButtonText: '重试',
    }).then(() => {
      router.replace('/style-select')
    }).catch(() => {
      startGeneration()
    })
  }
}

async function pollSeedreamOnce(taskId: string) {
  const maxAttempts = 60
  for (let attempts = 0; attempts < maxAttempts; attempts++) {
    await new Promise(resolve => setTimeout(resolve, 3000))
    const result = await aiService.pollSeedreamStatus(taskId, 3000, maxAttempts)
    if (result.status === 'completed' || result.status === 'failed') return result
  }
  return { status: 'failed', error: '轮询超时' } as any
}

async function pollApimartOnce(taskId: string) {
  const maxAttempts = 60
  for (let attempts = 0; attempts < maxAttempts; attempts++) {
    await new Promise(resolve => setTimeout(resolve, 3000))
    const result = await aiService.pollStatus(taskId, 3000, maxAttempts)
    if (result.status === 'completed' || result.status === 'failed') return result
  }
  return { status: 'failed', error: '轮询超时' } as any
}
</script>

<style scoped>
.generating-page {
  min-height: 100vh;
  background: var(--d-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
}

.magic-animation {
  position: relative;
  width: 140px;
  height: 140px;
  margin-bottom: 36px;
}

.pulse-ring {
  position: absolute;
  inset: -12px;
  border-radius: 50%;
  border: 2px solid var(--d-red-glow);
  animation: pulse-ring 2s ease-in-out infinite;
}

.orbit-ring {
  position: absolute;
  border-radius: 50%;
  border-style: solid;
  border-color: transparent;
}

.orbit-1 {
  inset: 0;
  border-width: 3px;
  border-top-color: var(--d-red);
  border-right-color: var(--d-pink-40);
  animation: orbit 1.2s linear infinite;
}

.orbit-2 {
  inset: 16px;
  border-width: 2.5px;
  border-bottom-color: var(--d-gold);
  border-left-color: rgba(255, 209, 102, 0.4);
  animation: orbit-rev 1.8s linear infinite;
}

.orbit-3 {
  inset: 32px;
  border-width: 2px;
  border-top-color: rgba(255, 255, 255, 0.25);
  animation: orbit 2.5s linear infinite;
}

.wand-container {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44px;
  animation: float-wand 2.2s ease-in-out infinite;
}

.generating-title {
  font-size: 22px;
  font-weight: 800;
  color: var(--d-text-full);
  text-align: center;
  margin-bottom: 8px;
  font-family: 'Fredoka', sans-serif;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--d-pink-10);
  padding: 6px 14px;
  border-radius: 50px;
  font-size: 13px;
  color: var(--d-red);
  font-weight: 700;
  margin-bottom: 36px;
  border: 1px solid var(--d-pink-25);
}

.sparkle-icon {
  font-size: 13px;
}

.steps-container {
  width: 100%;
  max-width: 310px;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 13px 15px;
  border-radius: 14px;
  background: var(--d-card);
  margin-bottom: 9px;
  border: 1.5px solid var(--d-border);
  transition: all 0.4s ease;
}

.step-item.done {
  background: var(--d-pink-08);
  border-color: var(--d-pink-30);
}

.step-item.active {
  border-color: var(--d-red);
}

.step-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--d-input);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-item.done .step-dot {
  background: var(--d-grad);
}

.step-item.active .step-dot {
  border: 2px solid var(--d-red);
  box-shadow: 0 0 0 4px var(--d-red-glow);
}

.check {
  font-size: 13px;
  color: white;
  font-weight: bold;
}

.dot-pulse {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--d-red);
  animation: blink-dot 0.8s ease infinite;
}

.step-num {
  font-size: 11px;
  color: var(--d-text-muted);
  font-weight: 800;
}

.step-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--d-text-muted);
}

.step-item.done .step-text,
.step-item.active .step-text {
  font-weight: 800;
  color: var(--d-text-full);
}

.step-item.active .step-text {
  color: var(--d-red);
}

.done-badge {
  margin-left: auto;
  font-size: 10px;
  color: var(--d-red);
  font-weight: 800;
  background: var(--d-pink-10);
  padding: 2px 7px;
  border-radius: 20px;
  border: 1px solid var(--d-pink-25);
}

.hint-text {
  font-size: 12px;
  color: var(--d-text-muted);
  margin-top: 24px;
}
</style>
