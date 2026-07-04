<template>
  <div class="success-page">
    <div class="glow-bg"></div>

    <div class="trophy">🏆</div>

    <h1 class="success-title">装备完成！</h1>

    <p class="success-desc">
      你的专属 T 恤已提交生产，<br />很快就会到你手上。
    </p>

    <div class="achievement-badge">
      <span>⭐</span>
      <span class="achievement-text">成就解锁：首件专属设计</span>
      <span>⭐</span>
    </div>

    <div class="final-preview">
      <TShirt :color-id="'white'" emoji="🍩" :e-size="58" />
    </div>

    <button class="restart-btn" @click="restart">
      🎮 再来一件
    </button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useDesignStore } from '@/stores/design'
import TShirt from '@/components/TShirt.vue'

const router = useRouter()
const designStore = useDesignStore()

function restart() {
  designStore.resetDraft()
  router.push('/')
}
</script>

<style scoped>
.success-page {
  min-height: 100vh;
  background: var(--d-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.glow-bg {
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--d-pink-08) 0%, transparent 70%);
  pointer-events: none;
}

.trophy {
  font-size: 76px;
  margin-bottom: 16px;
  animation: trophy-bounce 0.75s cubic-bezier(0.36, 0.07, 0.19, 0.97) both,
    trophy-float 3s 1s ease-in-out infinite;
}

.success-title {
  font-size: 28px;
  font-weight: 800;
  color: var(--d-text-full);
  margin: 0 0 6px;
  animation: rise-fade 0.5s 0.35s both;
  font-family: 'Fredoka', sans-serif;
}

.success-desc {
  font-size: 14px;
  color: var(--d-text-sub);
  line-height: 1.8;
  margin: 0 0 32px;
  animation: rise-fade 0.5s 0.45s both;
}

.achievement-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 209, 102, 0.08);
  border: 1.5px solid rgba(255, 209, 102, 0.35);
  border-radius: 16px;
  padding: 12px 20px;
  margin-bottom: 32px;
  animation: rise-fade 0.5s 0.5s both;
}

.achievement-text {
  font-size: 13px;
  font-weight: 800;
  color: var(--d-gold);
}

.final-preview {
  background: var(--d-soft-bg-radial);
  border-radius: 24px;
  padding: 28px 36px;
  margin-bottom: 36px;
  animation: rise-fade 0.5s 0.55s both;
  border: 1.5px solid var(--d-border);
  box-shadow: 0 0 40px var(--d-pink-10);
}

.restart-btn {
  padding: 17px 48px;
  border-radius: 14px;
  border: none;
  background: var(--d-grad);
  color: white;
  font-size: 16px;
  font-family: inherit;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 5px 0 var(--d-red-shadow), 0 8px 24px var(--d-red-glow);
  animation: rise-fade 0.5s 0.65s both;
  transition: transform 0.1s;
}

.restart-btn:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--d-red-shadow);
}

@keyframes trophy-bounce {
  0% { transform: scale(0.2) rotate(-15deg); opacity: 0; }
  55% { transform: scale(1.18) rotate(5deg); }
  75% { transform: scale(0.93) rotate(-2deg); }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

@keyframes trophy-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

@keyframes rise-fade {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
