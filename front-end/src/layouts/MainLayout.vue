<template>
  <div class="app-container">
    <!-- 顶部导航栏 - B站风格 -->
    <header class="header">
      <div class="header-inner">
        <!-- 左侧 Logo 和导航 -->
        <div class="header-left">
          <router-link to="/" class="logo">
            <div class="logo-icon">
              <svg viewBox="0 0 50 50" width="36" height="36">
                <rect x="8" y="8" width="34" height="34" rx="8" fill="#FB7299"/>
                <path d="M20 15 L32 25 L20 35 Z" fill="white"/>
              </svg>
            </div>
            <span class="logo-text">Audio</span>
          </router-link>

          <nav class="nav-list">
            <router-link to="/" class="nav-item" exact-active-class="active">
              <span class="nav-text">首页</span>
            </router-link>
            <router-link to="/live" class="nav-item" active-class="active">
              <span class="nav-text">直播</span>
            </router-link>
          </nav>
        </div>

        <!-- 中间搜索框 -->
        <div class="header-center">
          <div class="search-box">
            <input
              v-model="searchText"
              type="text"
              class="search-input"
              placeholder="搜索音频、用户"
              @keyup.enter="onSearch"
            />
            <button class="search-btn" @click="onSearch" aria-label="搜索">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7"/>
                <line x1="16.5" y1="16.5" x2="21" y2="21"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- 右侧用户区域 -->
        <div class="header-right">
          <template v-if="isLoggedIn">
            <!-- 创作者中心 -->
            <router-link to="/upload" class="create-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M12 4v16m-8-8h16"/>
              </svg>
              <span>投稿</span>
            </router-link>

            <!-- 消息 -->
            <button class="icon-btn" aria-label="消息">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9zm-6 8a2 2 0 100-4 2 2 0 000 4z"/>
              </svg>
              <span class="badge">3</span>
            </button>

            <!-- 用户头像 -->
            <a-popover placement="bottomRight" trigger="click">
              <div class="user-avatar">
                <img v-if="userInfo?.avatar" :src="userInfo.avatar" alt="用户头像" />
                <img v-else src="https://static.hdslb.com/images/akari.jpg" alt="默认头像" />
              </div>
              <template #content>
                <div class="user-dropdown">
                  <div class="user-info-header">
                    <img v-if="userInfo?.avatar" :src="userInfo.avatar" class="dropdown-avatar" />
                    <img v-else src="https://static.hdslb.com/images/akari.jpg" class="dropdown-avatar" />
                    <div class="dropdown-user-info">
                      <span class="dropdown-username">{{ userInfo?.nickName || '用户' }}</span>
                      <span class="dropdown-level">邮箱: {{ userInfo?.email }}</span>
                    </div>
                  </div>
                  <div class="dropdown-divider"></div>
                  <router-link to="/user/profile" class="dropdown-item">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                    </svg>
                    个人中心
                  </router-link>
                  <button class="dropdown-item" @click="toggleTheme">
                    <svg v-if="!isPinkTheme" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 000-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
                    </svg>
                    {{ isPinkTheme ? '浅色主题' : '粉红主题' }}
                  </button>
                  <router-link to="/settings" class="dropdown-item">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                    </svg>
                    设置
                  </router-link>
                  <div class="dropdown-divider"></div>
                  <button class="dropdown-item logout" @click="handleLogout">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                    </svg>
                    退出登录
                  </button>
                </div>
              </template>
            </a-popover>
          </template>

          <template v-else>
            <router-link to="/login" class="login-btn">登录</router-link>
            <router-link to="/register" class="register-btn">注册</router-link>
          </template>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="main-content">
      <router-view />
    </main>

    <!-- 播放器底部栏 -->
    <footer class="player-bar" v-if="currentAudio">
      <div class="player-inner">
        <!-- 播放进度条 -->
        <div class="player-progress">
          <div
            class="progress-played"
            :style="{ width: (currentTime / duration * 100) + '%' }"
          ></div>
        </div>

        <div class="player-content">
          <!-- 左侧音频信息 -->
          <div class="player-left">
            <div class="player-cover" @click="goToDetail">
              <img :src="currentAudio.cover || defaultCover" :alt="currentAudio.title" />
              <div class="cover-overlay">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            </div>
            <div class="player-info">
              <span class="player-title">{{ currentAudio.title }}</span>
              <span class="player-author">{{ currentAudio.author }}</span>
            </div>
          </div>

          <!-- 中间播放控制 -->
          <div class="player-center">
            <button class="player-ctrl-btn" @click="togglePlay" :aria-label="isPlaying ? '暂停' : '播放'">
              <svg v-if="isPlaying" viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </button>
            <div class="player-time">
              <span>{{ formatTime(currentTime) }}</span>
              <span class="time-sep">/</span>
              <span>{{ formatTime(duration) }}</span>
            </div>
          </div>

          <!-- 右侧音量控制 -->
          <div class="player-right">
            <button class="player-ctrl-btn" @click="toggleMute" :aria-label="isMuted ? '取消静音' : '静音'">
              <svg v-if="isMuted || volume === 0" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
              </svg>
            </button>
            <input
              type="range"
              class="volume-slider"
              min="0"
              max="100"
              v-model="volume"
              aria-label="音量"
            />
          </div>
        </div>
      </div>
    </footer>

    <!-- 音频元素 -->
    <audio
      ref="audioRef"
      :src="currentAudio?.url"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
      @loadedmetadata="onLoaded"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import { userLogout } from '@/api/user'

const router = useRouter()
const userStore = useUserStore()

const searchText = ref('')
const isLoggedIn = computed(() => userStore.isLoggedIn)
const userInfo = computed(() => userStore.userInfo)

// 主题切换
const isPinkTheme = ref(localStorage.getItem('theme') === 'pink')

const toggleTheme = () => {
  isPinkTheme.value = !isPinkTheme.value
  localStorage.setItem('theme', isPinkTheme.value ? 'pink' : 'light')
  document.documentElement.classList.toggle('theme-pink', isPinkTheme.value)
}

// 播放器状态
const audioRef = ref(null)
const currentAudio = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(80)
const isMuted = ref(false)

const defaultCover = 'https://picsum.photos/100/100?random=1'

watch(volume, (val) => {
  if (audioRef.value) {
    audioRef.value.volume = val / 100
  }
})

const onSearch = () => {
  if (searchText.value?.trim()) {
    router.push({ path: '/search', query: { q: searchText.value } })
  }
}

const handleLogout = async () => {
  try {
    await userLogout()
  } catch (e) {
    // ignore
  }
  userStore.clearUser()
  message.success('已退出')
  router.push('/')
}

const togglePlay = () => {
  if (!audioRef.value) return
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    audioRef.value.play().catch(() => {
      message.warning('无法播放')
    })
  }
  isPlaying.value = !isPlaying.value
}

const onTimeUpdate = () => {
  if (audioRef.value) {
    currentTime.value = audioRef.value.currentTime || 0
  }
}

const onLoaded = () => {
  if (audioRef.value) {
    duration.value = audioRef.value.duration || 0
  }
}

const onEnded = () => {
  isPlaying.value = false
}

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00'
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

const toggleMute = () => {
  isMuted.value = !isMuted.value
  if (audioRef.value) {
    audioRef.value.muted = isMuted.value
  }
}

const goToDetail = () => {
  if (currentAudio.value?.id) {
    router.push(`/audio/${currentAudio.value.id}`)
  }
}

onMounted(() => {
  userStore.checkLoginStatus()
  // 初始化主题
  if (isPinkTheme.value) {
    document.documentElement.classList.add('theme-pink')
  }
})
</script>

<style scoped>
/* ==========================================================================
   App Container
   ========================================================================== */

.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ==========================================================================
   Header - B站风格导航栏
   ========================================================================== */

.header {
  position: sticky;
  top: 0;
  z-index: 100;
  height: var(--navbar-height);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(24px);
  border-bottom: 1px solid var(--border-color);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.header-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 24px;
}

/* 左侧 Logo 和导航 */
.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-primary);
  letter-spacing: -0.5px;
}

.nav-list {
  display: flex;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: var(--font-size-base);
  font-weight: 500;
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out);
}

.nav-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--color-primary-muted);
  color: var(--color-primary);
}

.nav-icon {
  font-size: 16px;
}

.nav-text {
  font-size: var(--font-size-base);
}

/* 中间搜索框 */
.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  max-width: 520px;
  margin: 0 auto;
}

.search-box {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 420px;
  background: var(--bg-secondary);
  border-radius: var(--radius-full);
  padding: 0 6px 0 18px;
  height: 40px;
  border: 1.5px solid transparent;
  transition: all 0.3s ease;
}

.search-box:focus-within {
  background: white;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(251, 114, 153, 0.1);
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: var(--font-size-base);
  color: var(--text-primary);
  outline: none;
}

.search-input::placeholder {
  color: var(--text-placeholder);
}

.search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: none;
  background: var(--color-primary);
  color: white;
  cursor: pointer;
  border-radius: 50%;
  flex-shrink: 0;
  transition: all 0.25s ease;
  box-shadow: 0 2px 8px rgba(251, 114, 153, 0.3);
}

.search-btn:hover {
  background: var(--color-primary-hover);
  transform: scale(1.08);
  box-shadow: 0 4px 14px rgba(251, 114, 153, 0.4);
}

/* 右侧用户区域 */
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  font-weight: 500;
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out);
}

.create-btn:hover {
  background: var(--color-primary-hover);
  color: white;
}

.icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: var(--radius-full);
  transition: all var(--duration-fast) var(--ease-out);
}

.icon-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.icon-btn .badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background: var(--color-primary);
  color: white;
  font-size: 10px;
  font-weight: 600;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all var(--duration-fast) var(--ease-out);
}

.user-avatar:hover {
  border-color: var(--color-primary);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.login-btn {
  padding: 8px 16px;
  color: var(--text-secondary);
  font-size: var(--font-size-base);
  font-weight: 500;
  text-decoration: none;
  border-radius: var(--radius-md);
  transition: all var(--duration-fast) var(--ease-out);
}

.login-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.register-btn {
  padding: 8px 20px;
  background: var(--color-primary);
  color: white;
  font-size: var(--font-size-base);
  font-weight: 500;
  text-decoration: none;
  border-radius: var(--radius-md);
  transition: all var(--duration-fast) var(--ease-out);
}

.register-btn:hover {
  background: var(--color-primary-hover);
  color: white;
}

/* 用户下拉菜单 */
.user-dropdown {
  width: 240px;
  padding: 8px;
}

.user-info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
}

.dropdown-avatar {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
  object-fit: cover;
}

.dropdown-user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dropdown-username {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--text-primary);
}

.dropdown-level {
  font-size: var(--font-size-xs);
  color: var(--color-primary);
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: 8px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  color: var(--text-secondary);
  font-size: var(--font-size-base);
  text-decoration: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  border: none;
  background: transparent;
  width: 100%;
  transition: all var(--duration-fast) var(--ease-out);
}

.dropdown-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.dropdown-item.logout {
  color: var(--color-error);
}

.dropdown-item.logout:hover {
  background: rgba(255, 59, 48, 0.1);
}

/* ==========================================================================
   Main Content
   ========================================================================== */

.main-content {
  flex: 1;
  max-width: var(--content-max-width);
  width: 100%;
  margin: 0 auto;
  padding: 24px;
  padding-bottom: 100px;
}

/* ==========================================================================
   Player Bar - B站风格底部播放器
   ========================================================================== */

.player-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(24px);
  border-top: 1px solid var(--border-color);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08);
  z-index: 1000;
}

.player-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
}

.player-progress {
  height: 3px;
  background: var(--border-color);
  cursor: pointer;
}

.progress-played {
  height: 100%;
  background: var(--color-primary);
  transition: width 0.1s linear;
}

.player-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 24px;
}

.player-left {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 240px;
}

.player-cover {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
}

.player-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.player-cover:hover .cover-overlay {
  opacity: 1;
}

.player-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.player-title {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-author {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.player-center {
  display: flex;
  align-items: center;
  gap: 16px;
}

.player-ctrl-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  border-radius: var(--radius-full);
  transition: all var(--duration-fast) var(--ease-out);
}

.player-ctrl-btn:hover {
  background: var(--bg-hover);
  color: var(--color-primary);
}

.player-ctrl-btn:active {
  transform: scale(0.95);
}

.player-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.time-sep {
  opacity: 0.5;
}

.player-right {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 200px;
  justify-content: flex-end;
}

.volume-slider {
  width: 100px;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--border-color);
  border-radius: var(--radius-full);
  outline: none;
  cursor: pointer;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  cursor: pointer;
}

.volume-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  cursor: pointer;
  border: none;
}

/* ==========================================================================
   Responsive
   ========================================================================== */

@media (max-width: 1024px) {
  .header-inner {
    padding: 0 16px;
  }

  .nav-list {
    display: none;
  }
}

@media (max-width: 768px) {
  .header-center {
    display: none;
  }

  .create-btn span {
    display: none;
  }

  .player-left {
    width: 140px;
  }

  .player-right {
    width: auto;
  }

  .volume-slider {
    display: none;
  }

  .main-content {
    padding: 16px;
    padding-bottom: 80px;
  }
}
</style>