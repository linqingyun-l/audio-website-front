<template>
  <a-layout style="min-height: 100vh" class="cute-layout">
    <!-- 装饰性背景元素 -->
    <div class="bg-decorations">
      <div class="deco-cloud cloud-1">☁</div>
      <div class="deco-cloud cloud-2">☁</div>
      <div class="deco-star star-1">✦</div>
      <div class="deco-star star-2">✧</div>
      <div class="deco-star star-3">✦</div>
      <div class="deco-heart heart-1">♥</div>
      <div class="deco-heart heart-2">♥</div>
    </div>

    <a-layout-sider v-model:collapsed="collapsed" :trigger="null" collapsible :width="220" class="cute-sider">
      <div class="logo">
        <div class="logo-icon-wrapper">
          <span class="logo-icon">🌸</span>
        </div>
        <span v-if="!collapsed" class="logo-text">云笺青墨</span>
        <span v-else class="logo-text">管理</span>
      </div>
      <a-menu v-model:selectedKeys="selectedKeys" mode="inline" class="cute-menu" @click="handleMenuClick">
        <a-menu-item key="/">
          <template #icon>
            <DashboardOutlined />
          </template>
          <span>仪表盘</span>
        </a-menu-item>
        <a-menu-item key="/audit">
          <template #icon>
            <AuditOutlined />
          </template>
          <span>视频审核</span>
        </a-menu-item>
        <a-menu-item key="/category">
          <template #icon>
            <TagsOutlined />
          </template>
          <span>分类管理</span>
        </a-menu-item>
        <a-menu-item key="/catalog">
          <template #icon>
            <VideoCameraOutlined />
          </template>
          <span>视频管理</span>
        </a-menu-item>
        <a-menu-item key="/comment">
          <template #icon>
            <CommentOutlined />
          </template>
          <span>评论管理</span>
        </a-menu-item>
        <a-menu-item key="/user">
          <template #icon>
            <UserOutlined />
          </template>
          <span>用户管理</span>
        </a-menu-item>
        <a-menu-item key="/admin">
          <template #icon>
            <CrownOutlined />
          </template>
          <span>管理员管理</span>
        </a-menu-item>
      </a-menu>
      <!-- 侧边栏底部装饰 -->
      <div v-if="!collapsed" class="sider-footer">
        <span class="footer-deco">✨ 管理员 ✨</span>
      </div>
    </a-layout-sider>
    <a-layout class="cute-main">
      <a-layout-header class="cute-header">
        <div class="header-left">
          <MenuUnfoldOutlined v-if="collapsed" class="trigger" @click="collapsed = false" />
          <MenuFoldOutlined v-else class="trigger" @click="collapsed = true" />
          <div class="header-breadcrumb">
            <span class="breadcrumb-icon">🏠</span>
            <span class="breadcrumb-text">管理后台</span>
          </div>
        </div>
        <div class="header-right">
          <div class="header-decoration">
            <span class="deco-dot dot-pink"></span>
            <span class="deco-dot dot-blue"></span>
            <span class="deco-dot dot-purple"></span>
          </div>
          <a-dropdown>
            <span class="user-info">
              <a-avatar :src="userStore.userInfo?.avatar" :size="36" class="user-avatar" />
              <span class="user-name">{{ userStore.userInfo?.nickName || '管理员' }}</span>
              <span class="user-arrow">▾</span>
            </span>
            <template #overlay>
              <a-menu class="cute-dropdown-menu" @click="handleUserMenu">
                <a-menu-item key="logout" class="logout-item">
                  <LogoutOutlined /> 退出登录
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>
      <a-layout-content class="cute-content">
        <div class="content-wrapper">
          <router-view />
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import {
  DashboardOutlined,
  AuditOutlined,
  TagsOutlined,
  VideoCameraOutlined,
  CommentOutlined,
  UserOutlined,
  CrownOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined
} from '@ant-design/icons-vue'
import { Modal } from 'ant-design-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const collapsed = ref(false)
const selectedKeys = ref([route.path])

watch(() => route.path, (path) => {
  selectedKeys.value = [path]
})

const handleMenuClick = ({ key }) => {
  router.push(key)
}

const handleUserMenu = async ({ key }) => {
  if (key === 'logout') {
    Modal.confirm({
      title: '确认退出',
      content: '确定要退出登录吗？',
      onOk: async () => {
        await userStore.logout()
        router.push('/login')
      }
    })
  }
}

// Check login on mount
userStore.checkLoginStatus().then(() => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
  }
})
</script>

<style scoped>
/* 整体布局 - 多色调柔和渐变背景 */
.cute-layout {
  background: linear-gradient(135deg, #fff5f7 0%, #e8f4fd 35%, #f3e8ff 65%, #fff0f3 100%) !important;
  position: relative;
  overflow: hidden;
}

/* 装饰性背景元素 - 限制在布局内 */
.bg-decorations {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.deco-cloud {
  position: absolute;
  font-size: 32px;
  opacity: 0.15;
  animation: float-cloud 8s ease-in-out infinite;
}

.cloud-1 {
  top: 15%;
  right: 8%;
  animation-delay: 0s;
  color: #93c5fd;
}

.cloud-2 {
  bottom: 20%;
  left: 5%;
  animation-delay: 3s;
  color: #c4b5fd;
}

.deco-star {
  position: absolute;
  font-size: 18px;
  animation: twinkle 2.5s ease-in-out infinite;
}

.star-1 {
  top: 10%;
  left: 12%;
  animation-delay: 0s;
  color: #fbbf24;
}

.star-2 {
  top: 40%;
  right: 5%;
  animation-delay: 0.8s;
  color: #f472b6;
}

.star-3 {
  bottom: 15%;
  left: 30%;
  animation-delay: 1.5s;
  color: #a78bfa;
}

.deco-heart {
  position: absolute;
  font-size: 16px;
  animation: pulse-heart 3s ease-in-out infinite;
}

.heart-1 {
  top: 25%;
  right: 15%;
  animation-delay: 0.5s;
  color: #f9a8d4;
}

.heart-2 {
  bottom: 30%;
  left: 8%;
  animation-delay: 1.2s;
  color: #fda4af;
}

@keyframes float-cloud {

  0%,
  100% {
    transform: translateY(0) translateX(0);
  }

  50% {
    transform: translateY(-12px) translateX(8px);
  }
}

@keyframes twinkle {

  0%,
  100% {
    opacity: 0.15;
    transform: scale(1);
  }

  50% {
    opacity: 0.35;
    transform: scale(1.2);
  }
}

@keyframes pulse-heart {

  0%,
  100% {
    transform: scale(1);
    opacity: 0.15;
  }

  50% {
    transform: scale(1.15);
    opacity: 0.3;
  }
}

/* 侧边栏 - 粉紫渐变，圆润设计 */
.cute-sider {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 25%, #ec4899 60%, #f472b6 100%) !important;
  border-radius: 0 28px 28px 0 !important;
  box-shadow: 4px 0 28px rgba(168, 85, 247, 0.25) !important;
  overflow: hidden;
  position: relative;
  z-index: 10;
}

.cute-sider::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.06'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3Ccircle cx='10' cy='10' r='1.5'/%3E%3Ccircle cx='50' cy='50' r='1.5'/%3E%3C/g%3E%3C/svg%3E");
  pointer-events: none;
}

/* Logo */
.logo {
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  position: relative;
  z-index: 1;
}

.logo-icon-wrapper {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
  animation: gentle-bounce 3s ease-in-out infinite;
}

.logo-icon {
  font-size: 22px;
}

@keyframes gentle-bounce {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-3px);
  }
}

.logo-text {
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  white-space: nowrap;
  overflow: hidden;
  letter-spacing: 0.5px;
}

/* 菜单样式 */
.cute-menu {
  background: transparent !important;
  border-right: none !important;
  padding: 16px 8px;
}

.cute-menu :deep(.ant-menu-item) {
  margin: 6px 10px !important;
  border-radius: 14px !important;
  color: rgba(255, 255, 255, 0.88) !important;
  height: 46px !important;
  line-height: 46px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  font-weight: 500;
}

.cute-menu :deep(.ant-menu-item:hover) {
  background: rgba(255, 255, 255, 0.18) !important;
  color: #fff !important;
  transform: translateX(4px);
}

.cute-menu :deep(.ant-menu-item-selected) {
  background: rgba(255, 255, 255, 0.95) !important;
  color: #a855f7 !important;
  box-shadow: 0 4px 16px rgba(255, 255, 255, 0.3) !important;
  font-weight: 600;
}

.cute-menu :deep(.ant-menu-item-selected .anticon) {
  color: #a855f7 !important;
}

/* 侧边栏底部装饰 */
.sider-footer {
  position: absolute;
  bottom: 16px;
  left: 0;
  right: 0;
  text-align: center;
  z-index: 1;
}

.footer-deco {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 1px;
}

/* 主区域 */
.cute-main {
  overflow: hidden;
}

/* 头部 - 玻璃态效果 */
.cute-header {
  background: rgba(255, 255, 255, 0.88) !important;
  padding: 0 25px !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 20px rgba(168, 85, 247, 0.12) !important;
  border-radius: 0 0 28px 0;
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(168, 85, 247, 0.12);
  position: relative;
  z-index: 5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.trigger {
  font-size: 20px;
  cursor: pointer;
  color: #a855f7;
  transition: all 0.3s ease;
  padding: 10px;
  border-radius: 12px;
}

.trigger:hover {
  background: rgba(168, 85, 247, 0.08);
  transform: scale(1.05);
}

.header-breadcrumb {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  background: rgba(168, 85, 247, 0.06);
  border-radius: 20px;
}

.breadcrumb-icon {
  font-size: 14px;
}

.breadcrumb-text {
  font-size: 13px;
  color: #7c3aed;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-decoration {
  display: flex;
  gap: 6px;
}

.deco-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: dot-pulse 2s ease-in-out infinite;
}

.dot-pink {
  background: #f472b6;
  animation-delay: 0s;
}

.dot-blue {
  background: #60a5fa;
  animation-delay: 0.3s;
}

.dot-purple {
  background: #a78bfa;
  animation-delay: 0.6s;
}

@keyframes dot-pulse {

  0%,
  100% {
    opacity: 0.5;
    transform: scale(1);
  }

  50% {
    opacity: 1;
    transform: scale(1.3);
  }
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 24px;
  transition: all 0.3s ease;
  background: rgba(168, 85, 247, 0.06);
  border: 1px solid rgba(168, 85, 247, 0.1);
}

.user-info:hover {
  background: rgba(168, 85, 247, 0.12);
  border-color: rgba(168, 85, 247, 0.2);
}

.user-avatar {
  border: 2px solid #c4b5fd;
  box-shadow: 0 2px 8px rgba(168, 85, 247, 0.25);
}

.user-name {
  font-weight: 600;
  color: #6b7280;
  font-size: 14px;
}

.user-arrow {
  color: #a78bfa;
  font-size: 12px;
}

/* 下拉菜单 */
.cute-dropdown-menu {
  border-radius: 16px !important;
  box-shadow: 0 8px 32px rgba(168, 85, 247, 0.2) !important;
  border: 1px solid rgba(168, 85, 247, 0.15) !important;
  overflow: hidden;
  padding: 4px;
}

.cute-dropdown-menu :deep(.ant-dropdown-menu-item) {
  border-radius: 12px !important;
  margin: 2px 0 !important;
  padding: 10px 18px !important;
}

.cute-dropdown-menu :deep(.ant-dropdown-menu-item:hover) {
  background: linear-gradient(135deg, #faf5ff 0%, #fce7f3 100%) !important;
}

.logout-item {
  color: #ec4899 !important;
  font-weight: 500;
}

.logout-item:hover {
  color: #db2777 !important;
}

/* 内容区域 */
.cute-content {
  margin: 24px !important;
  min-height: 280px;
  position: relative;
  z-index: 1;
  overflow: visible;
}

.content-wrapper {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 24px;
  padding: 28px;
  box-shadow: 0 4px 28px rgba(168, 85, 247, 0.1);
  backdrop-filter: blur(12px);
  min-height: 280px;
  position: relative;
  overflow: visible;
}

.content-wrapper::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #c084fc, #f472b6, #60a5fa, #a78bfa, #c084fc);
  background-size: 200% 100%;
  animation: gradient-slide 6s linear infinite;
}

@keyframes gradient-slide {
  0% {
    background-position: 0% 50%;
  }

  100% {
    background-position: 200% 50%;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .cute-sider {
    border-radius: 0 20px 20px 0 !important;
  }

  .cute-header {
    padding: 0 18px !important;
    border-radius: 0 0 20px 0;
  }

  .cute-content {
    margin: 16px !important;
  }

  .content-wrapper {
    border-radius: 20px;
    padding: 20px;
  }

  .logo {
    height: 64px;
  }

  .logo-text {
    font-size: 15px;
  }

  .header-breadcrumb {
    display: none;
  }

  .header-decoration {
    display: none;
  }
}
</style>
