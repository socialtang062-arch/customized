<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-illustration">🎨</div>
      <h1 class="login-title">有画服饰工作室</h1>
      <p class="login-subtitle">登录后同步你的订单记录</p>

      <form class="login-form" @submit.prevent="handleLogin">
        <label class="field">
          <span class="field-label">邮箱</span>
          <input
            v-model="email"
            class="field-input"
            type="email"
            placeholder="elenatang@163.com"
            autocomplete="email"
            :disabled="authStore.isSubmitting"
          />
        </label>

        <label class="field">
          <span class="field-label">密码</span>
          <input
            v-model="password"
            class="field-input"
            type="password"
            placeholder="••••••••"
            autocomplete="current-password"
            :disabled="authStore.isSubmitting"
          />
        </label>

        <div v-if="authStore.error" class="login-error">
          {{ authStore.error }}
        </div>

        <div class="login-actions">
          <button class="login-btn" type="submit" :disabled="authStore.isSubmitting || !canSubmit">
            <span v-if="authStore.isSubmitting">{{ mode === 'register' ? '注册中...' : '登录中...' }}</span>
            <span v-else>{{ mode === 'register' ? '注 册' : '登 录' }}</span>
          </button>
          <button
            type="button"
            class="mode-toggle"
            :disabled="authStore.isSubmitting"
            @click="toggleMode"
          >
            {{ mode === 'register' ? '已有账号？去登录' : '没有账号？去注册' }}
          </button>
        </div>
      </form>

      <p class="login-hint">
        {{ mode === 'register'
          ? '首次注册将自动创建账号并登录'
          : '使用 Firebase Auth 邮箱密码登录' }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const mode = ref<'login' | 'register'>('login')

const canSubmit = computed(() => email.value.trim().length > 0 && password.value.length > 0)

function toggleMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
}

async function handleLogin() {
  if (!canSubmit.value) return
  try {
    if (mode.value === 'register') {
      await authStore.register(email.value.trim(), password.value)
    } else {
      await authStore.login(email.value.trim(), password.value)
    }
    const redirect = (route.query.redirect as string) || '/'
    router.replace(redirect)
  } catch {
    // 错误已在 store.error 中展示
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(135deg, #ffe9f3 0%, #fff5e6 50%, #e8f4ff 100%);
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-radius: 28px;
  padding: 36px 28px;
  box-shadow: 0 20px 60px rgba(255, 143, 175, 0.18);
}

.login-illustration {
  font-size: 56px;
  text-align: center;
  margin-bottom: 8px;
}

.login-title {
  font-size: 22px;
  font-weight: 700;
  text-align: center;
  color: #2d2d2d;
  margin: 0 0 4px;
}

.login-subtitle {
  font-size: 13px;
  text-align: center;
  color: #888;
  margin: 0 0 28px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12px;
  color: #666;
  padding-left: 4px;
}

.field-input {
  height: 44px;
  border: 1.5px solid #eee;
  border-radius: 12px;
  padding: 0 14px;
  font-size: 15px;
  background: #fafafa;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
}

.field-input:focus {
  border-color: #ff8faf;
  background: #fff;
}

.field-input:disabled {
  opacity: 0.6;
}

.login-error {
  font-size: 13px;
  color: #d44;
  background: #fff0f0;
  border-radius: 10px;
  padding: 8px 12px;
}

.login-btn {
  height: 48px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #ff8faf 0%, #ffb37a 100%);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 4px;
  transition: transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 8px 20px rgba(255, 143, 175, 0.35);
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 12px 24px rgba(255, 143, 175, 0.45);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 4px;
}

.mode-toggle {
  background: transparent;
  border: none;
  color: #ff8faf;
  font-size: 13px;
  cursor: pointer;
  padding: 6px;
}

.mode-toggle:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-hint {
  text-align: center;
  font-size: 11px;
  color: #aaa;
  margin-top: 20px;
}
</style>