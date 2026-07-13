<template>
  <div class="login-page">
    <div class="login-container">
      <!-- 左侧图片 -->
      <div class="login-visual">
        <img src="/static/登录注册.webp" alt="登录" class="visual-img" />
      </div>

      <!-- 右侧表单 -->
      <div class="login-form-area">
        <div class="form-header">
          <h1>登录</h1>
          <p>欢迎回来</p>
        </div>

        <a-form
          :model="form"
          :rules="rules"
          @finish="onSubmit"
          class="login-form"
          layout="vertical"
          autocomplete="on"
        >
          <a-form-item label="邮箱" name="email">
            <a-input
              v-model:value="form.email"
              size="large"
              placeholder="请输入邮箱"
              autocomplete="email"
            >
              <template #prefix>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="input-icon">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
              </template>
            </a-input>
          </a-form-item>

          <a-form-item label="密码" name="password">
            <a-input-password
              v-model:value="form.password"
              size="large"
              placeholder="请输入密码"
              autocomplete="current-password"
            >
              <template #prefix>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="input-icon">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item label="验证码" name="captcha">
            <div class="captcha-row">
              <a-input
                v-model:value="form.captcha"
                size="large"
                placeholder="请输入验证码"
                class="captcha-input"
                maxlength="6"
                autocomplete="one-time-code"
              >
                <template #prefix>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="input-icon">
                    <path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM8.9 6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2H8.9V6z"/>
                  </svg>
                </template>
              </a-input>
              <a-button
                class="captcha-btn"
                size="large"
                :disabled="captchaLoading || countdown > 0"
                @click="sendCaptcha"
              >
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </a-button>
            </div>
          </a-form-item>

          <a-form-item>
            <a-button type="primary" html-type="submit" size="large" block :loading="loading" class="submit-btn">
              登录
            </a-button>
          </a-form-item>
        </a-form>

        <div class="form-footer">
          <span>还没有账号？</span>
          <router-link to="/register" class="register-link">立即注册</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { userLogin, getCaptcha } from '@/api/user'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const form = reactive({
  email: '',
  password: '',
  captcha: ''
})

const rules = {
  email: [
    { required: true, message: '请输入邮箱' },
    { type: 'email', message: '请输入正确的邮箱格式' }
  ],
  password: [
    { required: true, message: '请输入密码' },
    { min: 6, message: '密码至少6位' }
  ],
  captcha: [
    { required: true, message: '请输入验证码' },
    { len: 6, message: '验证码为6位' }
  ]
}

const loading = ref(false)
const captchaLoading = ref(false)
const countdown = ref(0)

const sendCaptcha = async () => {
  if (!form.email) {
    message.warning('请先输入邮箱')
    return
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.email)) {
    message.warning('请输入正确的邮箱格式')
    return
  }
  captchaLoading.value = true
  try {
    await getCaptcha(form.email)
    message.success('验证码已发送')
    startCountdown()
  } catch (e) {
    message.error('发送失败，请稍后重试')
  }
  captchaLoading.value = false
}

const startCountdown = () => {
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const onSubmit = async () => {
  loading.value = true
  try {
    const res = await userLogin({
      email: form.email,
      password: form.password,
      captcha: form.captcha
    })
    console.log('登录返回数据:', res)
    userStore.setUserInfo(res)
    console.log('userStore状态:', userStore.userInfo)
    message.success('登录成功')
    router.push('/')
  } catch (e) {
    message.error(e.message || '登录失败')
  }
  loading.value = false
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FB7299 0%, #FFA3B5 50%, #63C5DA 100%);
  padding: 24px;
}

.login-container {
  display: flex;
  width: 900px;
  max-width: 100%;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

/* ==========================================================================
   Left Visual Area
   ========================================================================== */

.login-visual {
  width: 400px;
  flex-shrink: 0;
  background: var(--bg-secondary);
}

.visual-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* ==========================================================================
   Right Form Area
   ========================================================================== */

.login-form-area {
  flex: 1;
  padding: 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.form-header {
  margin-bottom: 32px;
}

.form-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.form-header p {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* Form */
.login-form {
  margin-bottom: 24px;
}

.input-icon {
  color: var(--text-placeholder);
}

.captcha-row {
  display: flex;
  gap: 12px;
}

.captcha-input {
  flex: 1;
}

.captcha-btn {
  min-width: 100px;
  background: var(--color-primary-muted);
  color: var(--color-primary);
  border: none;
  font-weight: 500;
}

.captcha-btn:hover:not(:disabled) {
  background: var(--color-primary);
  color: white;
}

.captcha-btn:disabled {
  background: var(--bg-hover);
  color: var(--text-disabled);
}

.submit-btn {
  height: 48px;
  font-size: var(--font-size-base);
  font-weight: 600;
  background: var(--color-primary);
  border: none;
  border-radius: var(--radius-md);
}

.submit-btn:hover {
  background: var(--color-primary-hover) !important;
}

/* Footer */
.form-footer {
  text-align: center;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.register-link {
  color: var(--color-primary);
  font-weight: 500;
  margin-left: 4px;
}

.register-link:hover {
  text-decoration: underline;
}

/* Focus states */
:deep(.ant-input:focus),
:deep(.ant-input-affix-wrapper:focus),
:deep(.ant-btn:focus-visible) {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* ==========================================================================
   Responsive
   ========================================================================== */

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }

  .login-visual {
    width: 100%;
    height: 200px;
  }

  .login-form-area {
    padding: 32px 24px;
  }
}
</style>