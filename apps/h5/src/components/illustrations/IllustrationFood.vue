<template>
  <div class="food-banner">
    <img
      src="/images/food-banner.png"
      alt="美食主题"
      class="banner-img"
    />
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.food-banner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.banner-img {
  width: 100%;
  height: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}
</style>