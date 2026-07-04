<template>
  <div class="bottom-bar">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 390px;
  background: linear-gradient(to top, var(--d-bg) 78%, rgba(8, 8, 8, 0));
  padding: 10px 16px 36px;
  z-index: 20;
  box-sizing: border-box;
}
</style>
