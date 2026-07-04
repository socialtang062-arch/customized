<template>
  <button
    class="primary-btn"
    :class="{ disabled }"
    :disabled="disabled"
    @click="$emit('click')"
  >
    <slot></slot>
  </button>
</template>

<script setup lang="ts">
defineProps<{
  disabled?: boolean
}>()

defineEmits(['click'])
</script>

<style scoped>
.primary-btn {
  width: 100%;
  padding: 16px;
  border-radius: 14px;
  border: none;
  font-size: 16px;
  font-family: inherit;
  font-weight: 800;
  cursor: pointer;
  background: var(--d-grad);
  color: white;
  box-shadow: 0 5px 0 var(--d-red-shadow), 0 8px 20px var(--d-red-glow);
  transform: translateY(0);
  transition: transform 0.1s, box-shadow 0.1s;
  letter-spacing: 0.3px;
}

.primary-btn:active:not(.disabled) {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--d-red-shadow);
}

.primary-btn.disabled {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.25);
  box-shadow: none;
  cursor: default;
}
</style>
