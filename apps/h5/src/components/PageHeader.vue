<template>
  <div class="page-header" :class="{ 'has-progress': showProgress }">
    <div class="header-row">
      <button v-if="showBack" class="back-btn" @click="$emit('back')">
        <van-icon name="arrow-left" />
      </button>
      <span v-if="title" class="header-title">{{ title }}</span>
    </div>
    <ProgressBar
      v-if="showProgress"
      :flow="flow"
      :step="step"
      :labels="stepLabels"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Icon as VanIcon } from 'vant'
import ProgressBar from './ProgressBar.vue'

const props = defineProps<{
  title?: string
  flow: string
  step: string
  showBack?: boolean
}>()

defineEmits(['back'])

const FLOW_LABELS: Record<string, string[]> = {
  food: ['道具', '技能', '召唤', '选卡', '装备', '调整', '完成'],
  zodiac: ['生肖', '技能', '召唤', '选卡', '装备', '调整', '完成'],
  pet: ['上传', '元素', '召唤', '选卡', '装备', '调整', '完成'],
  portrait: ['上传', '元素', '召唤', '选卡', '装备', '调整', '完成'],
  hot: ['技能', '召唤', '选卡', '装备', '调整', '完成'],
}

const showProgress = computed(() => props.flow && props.step)

const stepLabels = computed(() => {
  return FLOW_LABELS[props.flow] || ['道具', '技能', '召唤', '选卡', '装备', '调整', '完成']
})
</script>

<style scoped>
.page-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--d-card);
  border-bottom: 1px solid var(--d-border);
}

.header-row {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  gap: 8px;
  min-height: 52px;
}

.back-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--d-input);
  border: 1.5px solid var(--d-border);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-title {
  font-weight: 800;
  color: var(--d-text-full);
  font-size: 15px;
}
</style>
