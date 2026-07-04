<template>
  <div id="app">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup lang="ts">
</script>

<style>
/* Design Tokens — Macaron Cute Theme */
:root {
  /* Surfaces */
  --d-bg: #FFF6EE;
  --d-card: #FFFFFF;
  --d-input: #FFF0E3;

  /* Text */
  --d-text-full: #4A3A35;
  --d-text-sub: #8A7A72;
  --d-text-muted: #BFAEA6;

  /* Brand colors — macaron palette */
  --d-red: #FF8FA3;        /* macaron pink (primary) */
  --d-red-dark: #F26484;   /* deeper pink (pressed) */
  --d-red-shadow: #E25E7C; /* shadow base */
  --d-red-glow: rgba(255, 143, 163, 0.35);

  /* Pre-baked pink tints (for active states) */
  --d-pink-05: rgba(255, 143, 163, 0.05);
  --d-pink-08: rgba(255, 143, 163, 0.08);
  --d-pink-10: rgba(255, 143, 163, 0.10);
  --d-pink-12: rgba(255, 143, 163, 0.12);
  --d-pink-14: rgba(255, 143, 163, 0.14);
  --d-pink-15: rgba(255, 143, 163, 0.15);
  --d-pink-25: rgba(255, 143, 163, 0.25);
  --d-pink-30: rgba(255, 143, 163, 0.30);
  --d-pink-40: rgba(255, 143, 163, 0.40);
  --d-pink-55: rgba(255, 143, 163, 0.55);
  --d-pink-60: rgba(255, 143, 163, 0.60);

  --d-mint: #8DD9C0;       /* macaron mint (secondary) */
  --d-mint-dark: #6CC6A8;
  --d-mint-glow: rgba(141, 217, 192, 0.35);

  --d-gold: #FFD8A8;       /* macaron peach */
  --d-lavender: #C9B6F0;   /* macaron lavender */
  --d-sky: #A8D8F0;        /* macaron sky blue */

  /* Borders & gradients */
  --d-border: rgba(74, 58, 53, 0.10);
  --d-border-strong: rgba(74, 58, 53, 0.18);
  --d-grad: linear-gradient(135deg, #FFB7B2 0%, #FFD8A8 50%, #FFE5A0 100%);
  --d-grad-primary: linear-gradient(135deg, #FF8FA3 0%, #F26484 100%);
  --d-grad-mint: linear-gradient(135deg, #8DD9C0 0%, #6CC6A8 100%);

  /* Soft pink placeholder bg (replaces dark radial) */
  --d-soft-bg: linear-gradient(135deg, #FFF0E3 0%, #FFE5EC 100%);
  --d-soft-bg-radial: radial-gradient(circle at center, #FFF0E3 0%, #FFE5EC 100%);

  /* Modal overlay (much lighter than before) */
  --d-overlay: rgba(74, 58, 53, 0.35);
}

* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html {
  font-size: 16px;
}

body {
  margin: 0;
  font-family: 'Nunito', system-ui, -apple-system, sans-serif;
  background: var(--d-bg);
  color: var(--d-text-full);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::-webkit-scrollbar {
  display: none;
}

input,
textarea,
button {
  font-family: inherit;
}

input::placeholder,
textarea::placeholder {
  color: var(--d-text-muted);
}

#app {
  width: 100%;
  min-height: 100vh;
  background: var(--d-bg);
}

/* Vant light overrides */
.van-nav-bar {
  background: var(--d-card) !important;
  border-bottom: 1px solid var(--d-border);
}

.van-nav-bar__title {
  color: var(--d-text-full) !important;
  font-weight: 800 !important;
}

.van-nav-bar__text {
  color: var(--d-text-sub) !important;
}

.van-icon {
  color: var(--d-text-full) !important;
}

.van-hairline--bottom::after {
  display: none;
}

.van-goods-action {
  background: var(--d-card) !important;
  border-top: 1px solid var(--d-border) !important;
}

.van-goods-action-button {
  background: var(--d-grad-primary) !important;
  border: none !important;
  font-weight: 800 !important;
}

.van-field {
  background: var(--d-input) !important;
  border-radius: 12px !important;
  padding: 13px 14px !important;
}

.van-field__control {
  color: var(--d-text-full) !important;
  font-size: 14px !important;
}

.van-field__body {
  border: 2px solid var(--d-border) !important;
  border-radius: 12px !important;
}

.van-field--focused .van-field__body {
  border-color: var(--d-red) !important;
  box-shadow: 0 0 0 3px var(--d-red-glow) !important;
}

.van-field__word-limit {
  color: var(--d-text-muted) !important;
}

/* Vant Toast (cute pink) */
.van-toast {
  background: rgba(255, 255, 255, 0.96) !important;
  color: var(--d-text-full) !important;
  border: 1.5px solid var(--d-border) !important;
  border-radius: 14px !important;
  box-shadow: 0 8px 24px var(--d-red-glow) !important;
}

.van-toast__text {
  color: var(--d-text-full) !important;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Animations */
@keyframes shimmer {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

@keyframes card-pop {
  from { transform: scale(0.96); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

@keyframes orbit {
  to { transform: rotate(360deg); }
}

@keyframes orbit-rev {
  to { transform: rotate(-360deg); }
}

@keyframes pulse-ring {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.2); opacity: 0; }
}

@keyframes float-wand {
  0%, 100% { transform: translateY(0) rotate(-10deg); }
  50% { transform: translateY(-8px) rotate(10deg); }
}

@keyframes blink-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.3; transform: scale(0.7); }
}

@keyframes step-appear {
  from { opacity: 0; transform: translateX(-8px); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes card-reveal {
  from { opacity: 0; transform: translateY(16px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
