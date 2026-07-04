<template>
  <div class="progress-bar-container">
    <div class="bar-row">
      <div class="bar-track">
        <div class="bar-fill" :style="{ width: `${percent}%` }"></div>
      </div>
      <span class="percent-text">{{ percent }}%</span>
    </div>
    <div class="step-dots">
      <template v-for="(label, i) in labels" :key="label">
        <div class="step-item">
          <div
            class="step-dot"
            :class="{ done: i < currentIdx, active: i === currentIdx }"
          >
            <span v-if="done(i)" class="check-icon">✓</span>
            <span v-else class="step-num">{{ i + 1 }}</span>
          </div>
          <span class="step-label" :class="{ active: i === currentIdx, done: i < currentIdx }">
            {{ label }}
          </span>
        </div>
        <div v-if="i < labels.length - 1" class="step-line" :class="{ filled: i < currentIdx }"></div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  flow: string
  step: string
  labels: string[]
}>()

const currentIdx = computed(() => {
  const idx = props.labels.indexOf(props.step)
  return idx >= 0 ? idx : 0
})

const percent = computed(() => {
  return Math.round(((currentIdx.value + 1) / props.labels.length) * 100)
})

function done(i: number) {
  return i < currentIdx.value
}
</script>

<style scoped>
.progress-bar-container {
  padding: 8px 16px 12px;
  background: var(--d-card);
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.bar-track {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  background: var(--d-grad);
  box-shadow: 0 0 10px var(--d-red-glow);
  transition: width 0.5s ease;
}

.percent-text {
  font-size: 11px;
  font-weight: 800;
  color: var(--d-red);
  min-width: 30px;
}

.step-dots {
  display: flex;
  align-items: flex-start;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.step-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  transition: all 0.3s;
  flex-shrink: 0;
}

.step-dot.active {
  width: 22px;
  height: 22px;
  background: var(--d-grad);
  box-shadow: 0 0 0 4px var(--d-red-glow);
}

.step-dot.done {
  background: var(--d-grad);
}

.check-icon {
  font-size: 9px;
  color: white;
  font-weight: bold;
}

.step-num {
  font-size: 9px;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.25);
}

.step-dot.active .step-num {
  color: white;
}

.step-label {
  font-size: 8px;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.22);
  font-weight: 500;
}

.step-label.active {
  color: var(--d-red);
  font-weight: 800;
}

.step-label.done {
  color: var(--d-red);
}

.step-line {
  flex: 1;
  height: 2px;
  margin: 0 2px 12px;
  background: rgba(255, 255, 255, 0.07);
  transition: background 0.3s;
}

.step-line.filled {
  background: var(--d-red);
}
</style>
