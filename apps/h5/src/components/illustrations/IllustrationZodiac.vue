<template>
  <div class="zodiac-banner">
    <img
      src="/images/zodiac-banner.png"
      alt="动物·生肖定制"
      class="zodiac-img"
    />
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.zodiac-banner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.zodiac-img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
}
</style>