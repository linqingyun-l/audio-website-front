<template>
  <div class="login-page">
    <!-- 装饰性背景元素 -->
    <div class="bg-decoration">
      <div class="cloud cloud-1"></div>
      <div class="cloud cloud-2"></div>
      <div class="cloud cloud-3"></div>
      <div class="star star-1">✦</div>
      <div class="star star-2">✧</div>
      <div class="star star-3">✦</div>
      <div class="heart heart-1">♥</div>
      <div class="heart heart-2">♥</div>
      <div class="sparkle sparkle-1">✨</div>
      <div class="sparkle sparkle-2">✨</div>
    </div>

    <div class="login-card">
      <!-- 可爱的顶部装饰 -->
      <div class="card-header">
        <div class="cute-avatar">
          <span class="avatar-icon">🌸</span>
        </div>
        <h2 class="login-title">云笺青墨</h2>
        <p class="login-subtitle">管理后台</p>
      </div>

      <a-form :model="formState" @finish="handleLogin" layout="vertical" class="cute-form">
        <a-form-item label="邮箱" name="email" :rules="[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]">
          <div class="input-wrapper">
            <span class="input-icon">✉️</span>
            <a-input v-model:value="formState.email" placeholder="请输入邮箱" size="large" class="cute-input" />
          </div>
        </a-form-item>

        <a-form-item label="密码" name="password" :rules="[{ required: true, message: '请输入密码' }]">
          <div class="input-wrapper">
            <span class="input-icon">🔒</span>
            <a-input-password v-model:value="formState.password" placeholder="请输入密码" size="large" class="cute-input" />
          </div>
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" block size="large" :loading="loading" class="cute-btn submit-btn">
            <span class="btn-content">
              <span v-if="!loading" class="btn-icon">🚀</span>
              {{ loading ? '登录中...' : '登录' }}
            </span>
          </a-button>
        </a-form-item>
      </a-form>

      <!-- 底部装饰 -->
      <div class="card-footer">
        <div class="decoration-line">
          <span class="deco-star">⭐</span>
          <span class="deco-text">欢迎回来</span>
          <span class="deco-star">⭐</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { adminLogin } from '@/api/admin'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)

const formState = reactive({
  email: '',
  password: ''
})

const handleLogin = async () => {
  loading.value = true
  try {
    const data = await adminLogin({
      email: formState.email,
      password: formState.password
    })
    userStore.setUserInfo(data)
    message.success('登录成功')
    router.push('/')
  } catch (e) {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fff5f7 0%, #fce4ec 50%, #fff0f3 100%);
  position: relative;
  overflow: hidden;
}

/* 装饰性背景元素 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 50px;
  box-shadow: 0 4px 15px rgba(255, 182, 193, 0.2);
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  background: inherit;
  border-radius: 50%;
}

.cloud-1 {
  width: 100px;
  height: 40px;
  top: 10%;
  left: 10%;
  animation: float 6s ease-in-out infinite;
}

.cloud-1::before {
  width: 50px;
  height: 50px;
  top: -25px;
  left: 15px;
}

.cloud-1::after {
  width: 35px;
  height: 35px;
  top: -15px;
  left: 50px;
}

.cloud-2 {
  width: 80px;
  height: 32px;
  top: 20%;
  right: 15%;
  animation: float 8s ease-in-out infinite 1s;
}

.cloud-2::before {
  width: 40px;
  height: 40px;
  top: -20px;
  left: 12px;
}

.cloud-2::after {
  width: 28px;
  height: 28px;
  top: -12px;
  left: 40px;
}

.cloud-3 {
  width: 70px;
  height: 28px;
  bottom: 25%;
  left: 20%;
  animation: float 7s ease-in-out infinite 2s;
}

.cloud-3::before {
  width: 35px;
  height: 35px;
  top: -18px;
  left: 10px;
}

.cloud-3::after {
  width: 25px;
  height: 25px;
  top: -10px;
  left: 35px;
}

.star {
  position: absolute;
  font-size: 24px;
  color: #ffb6c1;
  animation: twinkle 2s ease-in-out infinite;
}

.star-1 { top: 15%; right: 25%; animation-delay: 0s; }
.star-2 { top: 35%; left: 8%; animation-delay: 0.5s; }
.star-3 { bottom: 20%; right: 10%; animation-delay: 1s; }

.heart {
  position: absolute;
  font-size: 20px;
  color: #ff85a2;
  animation: pulse 2s ease-in-out infinite;
}

.heart-1 { top: 25%; left: 5%; animation-delay: 0.3s; }
.heart-2 { bottom: 30%; right: 8%; animation-delay: 0.8s; }

.sparkle {
  position: absolute;
  font-size: 28px;
  animation: sparkle-anim 3s ease-in-out infinite;
}

.sparkle-1 { top: 8%; left: 25%; animation-delay: 0.2s; }
.sparkle-2 { bottom: 15%; right: 20%; animation-delay: 1.2s; }

@keyframes float {
  0%, 100% { transform: translateY(0) translateX(0); }
  50% { transform: translateY(-15px) translateX(10px); }
}

@keyframes twinkle {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.8; }
}

@keyframes sparkle-anim {
  0%, 100% { transform: rotate(0deg) scale(1); opacity: 1; }
  50% { transform: rotate(180deg) scale(1.1); opacity: 0.7; }
}

/* 登录卡片 */
.login-card {
  width: 420px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  box-shadow:
    0 8px 32px rgba(255, 182, 193, 0.25),
    0 0 0 1px rgba(255, 182, 193, 0.15);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(12px);
}

/* 卡片头部 */
.card-header {
  text-align: center;
  margin-bottom: 32px;
}

.cute-avatar {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #ff85a2 0%, #ff6b9d 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  box-shadow: 0 4px 16px rgba(255, 107, 157, 0.35);
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

.avatar-icon {
  font-size: 36px;
}

.login-title {
  font-size: 26px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #374151;
}

.login-subtitle {
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
  font-weight: 500;
}

/* 表单样式 */
.cute-form :deep(.ant-form-item-label > label) {
  color: #6b7280;
  font-weight: 600;
  font-size: 14px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  font-size: 18px;
  z-index: 1;
}

.cute-input {
  border-radius: 14px !important;
  border: 1px solid #e5e7eb !important;
  padding-left: 44px !important;
  transition: all 0.3s ease !important;
  background: #fafafa !important;
}

.cute-input:hover {
  border-color: #ffb6c1 !important;
}

.cute-input:focus,
.cute-input-focused {
  border-color: #ff5c8d !important;
  box-shadow: 0 0 0 3px rgba(255, 92, 141, 0.1) !important;
  background: #fff !important;
}

.captcha-row {
  display: flex;
  gap: 12px;
}

.captcha-input {
  flex: 1;
}

.captcha-input .cute-input {
  padding-left: 44px !important;
}

/* 按钮样式 */
.cute-btn {
  border-radius: 14px !important;
  font-weight: 600 !important;
  border: none !important;
  height: 48px !important;
  transition: all 0.3s ease !important;
  position: relative;
  overflow: hidden;
}

.cute-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
  transition: left 0.5s ease;
}

.cute-btn:hover::before {
  left: 100%;
}

.captcha-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff6b9d 100%) !important;
  color: #fff !important;
  min-width: 140px !important;
  box-shadow: 0 2px 10px rgba(255, 107, 157, 0.3) !important;
}

.captcha-btn:hover:not(:disabled) {
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 14px rgba(255, 107, 157, 0.4) !important;
}

.captcha-btn:disabled {
  background: #e5e7eb !important;
  color: #9ca3af !important;
  cursor: not-allowed !important;
}

.submit-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%) !important;
  color: #fff !important;
  font-size: 16px !important;
  box-shadow: 0 4px 16px rgba(255, 92, 141, 0.35) !important;
}

.submit-btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 20px rgba(255, 92, 141, 0.4) !important;
}

.submit-btn:active {
  transform: translateY(0) !important;
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-icon,
.timer-icon {
  font-size: 18px;
}

/* 底部装饰 */
.card-footer {
  margin-top: 24px;
  text-align: center;
}

.decoration-line {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.deco-star {
  font-size: 14px;
  color: #ffb6c1;
}

.deco-text {
  font-size: 13px;
  color: #9ca3af;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-card {
    width: 90%;
    padding: 30px 24px;
    border-radius: 20px;
  }

  .cute-avatar {
    width: 70px;
    height: 70px;
  }

  .avatar-icon {
    font-size: 30px;
  }

  .login-title {
    font-size: 22px;
  }

  .captcha-row {
    flex-direction: column;
    gap: 12px;
  }

  .captcha-btn {
    width: 100% !important;
    min-width: unset !important;
  }
}
</style>
