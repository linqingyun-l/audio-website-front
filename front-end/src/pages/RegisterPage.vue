<template>
  <div class="register-page">
    <div class="register-container">
      <!-- 左侧图片 -->
      <div class="register-visual">
        <img src="/static/登录注册.webp" alt="注册" class="visual-img" />
      </div>

      <!-- 右侧表单 -->
      <div class="register-form-area">
        <div class="form-header">
          <h1>注册</h1>
          <p>创建你的 Audio 账号</p>
        </div>

        <a-form
          :model="form"
          :rules="rules"
          @finish="onSubmit"
          class="register-form"
          layout="vertical"
          autocomplete="on"
        >
          <a-form-item label="用户名" name="username">
            <a-input
              v-model:value="form.username"
              size="large"
              placeholder="请输入用户名（2-20个字符）"
              autocomplete="username"
            >
              <template #prefix>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="input-icon">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </template>
            </a-input>
          </a-form-item>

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
              placeholder="请输入密码（至少6位）"
              autocomplete="new-password"
            >
              <template #prefix>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="input-icon">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              </template>
            </a-input-password>
            <div class="form-hint">密码长度至少6位，建议包含字母和数字</div>
          </a-form-item>

          <a-form-item label="确认密码" name="confirmPassword">
            <a-input-password
              v-model:value="form.confirmPassword"
              size="large"
              placeholder="请再次输入密码"
              autocomplete="new-password"
            >
              <template #prefix>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="input-icon">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item>
            <a-button type="primary" html-type="submit" size="large" block :loading="loading" class="submit-btn">
              注册
            </a-button>
          </a-form-item>
        </a-form>

        <div class="form-footer">
          <span>已有账号？</span>
          <router-link to="/login" class="login-link">立即登录</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { userRegister } from '@/api/user'

const router = useRouter()

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const validateConfirmPassword = async (rule, value) => {
  if (!value) {
    return Promise.reject('请确认密码')
  }
  if (value !== form.password) {
    return Promise.reject('两次输入的密码不一致')
  }
  return Promise.resolve()
}

const rules = {
  username: [
    { required: true, message: '请输入用户名' },
    { min: 2, max: 20, message: '用户名2-20个字符' }
  ],
  email: [
    { required: true, message: '请输入邮箱' },
    { type: 'email', message: '请输入正确的邮箱格式' }
  ],
  password: [
    { required: true, message: '请输入密码' },
    { min: 6, message: '密码至少6位' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码' },
    { validator: validateConfirmPassword, trigger: 'change' }
  ]
}

const loading = ref(false)

const onSubmit = async () => {
  loading.value = true
  try {
    await userRegister({
      nickName: form.username,
      email: form.email,
      password: form.password
    })
    message.success('注册成功，请登录')
    router.push('/login')
  } catch (e) {
    message.error(e.message || '注册失败')
  }
  loading.value = false
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FB7299 0%, #FFA3B5 50%, #63C5DA 100%);
  padding: 24px;
}

.register-container {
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

.register-visual {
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

.register-form-area {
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
.register-form {
  margin-bottom: 24px;
}

.input-icon {
  color: var(--text-placeholder);
}

.form-hint {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  margin-top: 4px;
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

.login-link {
  color: var(--color-primary);
  font-weight: 500;
  margin-left: 4px;
}

.login-link:hover {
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
  .register-container {
    flex-direction: column;
  }

  .register-visual {
    width: 100%;
    height: 200px;
  }

  .register-form-area {
    padding: 32px 24px;
  }
}
</style>