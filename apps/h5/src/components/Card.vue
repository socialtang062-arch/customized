<template>
  <div class="card" :style="style">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue'

withDefaults(defineProps<{
  style?: CSSProperties
}>(), {
  style: () => ({})
})
</script>

<style scoped>
.card {
  background: var(--d-card);
  border-radius: 16px;
  border: 1px solid var(--d-border);
}
</style>
