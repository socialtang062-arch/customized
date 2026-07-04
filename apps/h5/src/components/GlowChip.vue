<template>
  <button class="glow-chip" :class="{ active }" @click="$emit('click')">
    <slot></slot>
  </button>
</template>

<script setup lang="ts">
defineProps<{
  active?: boolean
}>()

defineEmits(['click'])
</script>

<style scoped>
.glow-chip {
  padding: 9px 16px;
  border-radius: 50px;
  border: 2px solid var(--d-border);
  background: var(--d-input);
  color: var(--d-text-sub);
  font-size: 14px;
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}

.glow-chip.active {
  border-color: var(--d-red);
  background: var(--d-pink-14);
  color: var(--d-red);
  box-shadow: 0 0 0 3px var(--d-red-glow);
}
</style>
