<template>
  <div class="pet-banner">
    <img
      src="/images/pet2-banner.png"
      alt="宠物定制"
      class="banner-img"
    />
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.pet-banner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.banner-img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
}
</style>