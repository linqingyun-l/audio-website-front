<template>
  <div class="live-home">
    <!-- Banner 区域 -->
    <div class="live-banner">
      <div class="banner-content">
        <div class="banner-text">
          <h1 class="banner-title">云笺青墨 直播</h1>
          <p class="banner-desc">发现精彩直播内容，与主播实时互动</p>
        </div>
        <div class="banner-actions">
          <button class="btn-glow" @click="handleCreateRoom">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
            我要开播
          </button>
        </div>
      </div>
      <div class="banner-decoration">
        <div class="decoration-circle circle-1"></div>
        <div class="decoration-circle circle-2"></div>
        <div class="decoration-circle circle-3"></div>
        <div class="decoration-wave"></div>
      </div>
    </div>

    <!-- 分类筛选 + 状态筛选 -->
    <div class="filter-bar">
      <div class="category-list">
        <button
          v-for="cat in categories"
          :key="cat.id"
          class="category-tab"
          :class="{ active: activeCategory === cat.id }"
          @click="activeCategory = cat.id"
        >
          {{ cat.name }}
        </button>
      </div>
      <div class="status-filter">
        <button
          v-for="s in statusFilters"
          :key="s.value"
          class="status-tab"
          :class="{ active: activeStatus === s.value }"
          @click="activeStatus = s.value"
        >
          <span v-if="s.value === 1" class="status-dot live"></span>
          <span v-else-if="s.value === 0" class="status-dot offline"></span>
          {{ s.label }}
        </button>
      </div>
    </div>

    <!-- 直播间列表 -->
    <div class="live-section">
      <div class="section-header">
        <h2 class="section-title">
          <span class="title-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="var(--color-primary)">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          </span>
          全部直播间
        </h2>
        <div class="section-stats">
          <span class="stat-chip live" v-if="liveCount > 0">
            <span class="chip-dot"></span>
            {{ liveCount }} 直播中
          </span>
          <span class="stat-chip offline" v-if="offlineCount > 0">
            {{ offlineCount }} 未开播
          </span>
          <span class="room-total">共 {{ filteredRooms.length }} 个</span>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && filteredRooms.length === 0" class="empty-state">
        <div class="empty-illustration">
          <svg viewBox="0 0 120 120" width="120" height="120">
            <defs>
              <linearGradient id="emptyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#FB7299;stop-opacity:0.15" />
                <stop offset="100%" style="stop-color:#ff9ec6;stop-opacity:0.08" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="56" fill="url(#emptyGrad)" stroke="#FB7299" stroke-width="1" stroke-opacity="0.2"/>
            <rect x="32" y="35" width="56" height="40" rx="6" fill="none" stroke="#FB7299" stroke-width="1.5" stroke-opacity="0.4"/>
            <circle cx="60" cy="55" r="10" fill="none" stroke="#FB7299" stroke-width="1.5" stroke-opacity="0.5"/>
            <path d="M56 55 L63 59 L56 63Z" fill="#FB7299" fill-opacity="0.5"/>
            <path d="M42 80 L52 72 L60 76 L78 64 L88 70" fill="none" stroke="#FB7299" stroke-width="1" stroke-opacity="0.3" stroke-linecap="round"/>
          </svg>
        </div>
        <p class="empty-title">暂无直播间</p>
        <span class="empty-desc">成为第一个开播的人吧</span>
        <button class="btn-glow small" @click="handleCreateRoom">立即开播</button>
      </div>

      <!-- 加载骨架 -->
      <div v-if="loading" class="live-grid">
        <div v-for="i in 8" :key="i" class="room-card skeleton-card">
          <div class="card-cover skeleton" style="height: 160px;"></div>
          <div class="card-body">
            <div class="skeleton" style="width: 40px; height: 40px; border-radius: 50%;"></div>
            <div class="card-meta skeleton-text">
              <div class="skeleton" style="width: 70%; height: 16px;"></div>
              <div class="skeleton" style="width: 40%; height: 12px;"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 直播间卡片 -->
      <div v-else class="live-grid">
        <router-link
          v-for="room in filteredRooms"
          :key="room.id"
          :to="`/live/${room.id}`"
          class="room-card"
          :class="{ 'is-offline': room.status === 0 }"
        >
          <div class="card-cover">
            <img
              v-if="room.coverUrl"
              :src="room.coverUrl"
              :alt="room.title"
              loading="lazy"
            />
            <div v-else class="cover-placeholder" :class="{ 'offline-cover': room.status === 0 }">
              <svg v-if="room.status === 1" viewBox="0 0 24 24" width="48" height="48" fill="var(--text-disabled)">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="48" height="48" fill="rgba(255,255,255,0.25)">
                <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/>
              </svg>
            </div>

            <!-- 状态标签 -->
            <div class="live-badge" :class="room.status === 1 ? 'badge-live' : 'badge-offline'">
              <span v-if="room.status === 1" class="live-dot"></span>
              <svg v-else viewBox="0 0 24 24" width="10" height="10" fill="currentColor">
                <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/>
              </svg>
              {{ room.status === 1 ? '直播中' : '未开播' }}
            </div>

            <!-- 观看人数（仅直播中显示） -->
            <div v-if="room.status === 1" class="view-count">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="white">
                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
              </svg>
              {{ formatViewCount(room.viewCount) }}
            </div>

            <!-- 未开播提示遮罩 -->
            <div v-if="room.status === 0" class="offline-overlay">
              <span>等待开播</span>
            </div>
          </div>
          <div class="card-body">
            <div class="card-avatar" :class="{ 'avatar-pulse': room.status === 1 }">
              <img
                :src="room.avatar || 'https://static.hdslb.com/images/akari.jpg'"
                alt="主播头像"
              />
            </div>
            <div class="card-meta">
              <span class="card-title">{{ room.title || '未命名直播间' }}</span>
              <span class="card-author">{{ room.nickName || '未知主播' }}</span>
            </div>
          </div>
        </router-link>
      </div>
    </div>

    <!-- 创建直播间弹窗 -->
    <a-modal
      v-model:open="createModalVisible"
      title="创建直播间"
      @ok="handleCreateConfirm"
      @cancel="createModalVisible = false"
      :confirm-loading="creating"
      okText="创建"
      cancelText="取消"
    >
      <div class="create-form">
        <div class="form-item">
          <label class="form-label">直播间标题</label>
          <input
            v-model="newRoomTitle"
            type="text"
            class="form-input"
            placeholder="给直播间起个名字吧"
            maxlength="30"
            @keyup.enter="handleCreateConfirm"
          />
          <span class="form-hint">{{ newRoomTitle.length }}/30</span>
        </div>
      </div>
    </a-modal>

    <!-- 推流信息弹窗 -->
    <a-modal
      v-model:open="streamInfoVisible"
      title="直播间创建成功"
      :footer="null"
      width="520px"
    >
      <div class="stream-info">
        <div class="stream-info-tip">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--color-primary)">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
          </svg>
          <span>请将以下信息填入 OBS 推流设置中</span>
        </div>

        <div class="stream-field">
          <label class="stream-label">推流地址 (RTMP URL)</label>
          <div class="stream-value-row">
            <code class="stream-value">{{ createdRoom?.streamUrl }}</code>
            <button class="copy-btn" @click="copyToClipboard(createdRoom?.streamUrl)">复制</button>
          </div>
        </div>

        <div class="stream-field">
          <label class="stream-label">推流密钥 (Stream Key)</label>
          <div class="stream-value-row">
            <code class="stream-value stream-key">{{ createdRoom?.streamKey }}</code>
            <button class="copy-btn" @click="copyToClipboard(createdRoom?.streamKey)">复制</button>
          </div>
        </div>

        <div class="stream-obs-guide">
          <p class="guide-title">OBS 设置步骤：</p>
          <ol class="guide-list">
            <li>打开 OBS → 设置 → 推流</li>
            <li>服务选择 <strong>自定义</strong></li>
            <li>将「推流地址」粘贴到 <strong>服务器</strong> 栏</li>
            <li>将「推流密钥」粘贴到 <strong>串流密钥</strong> 栏</li>
            <li>点击「开始推流」即可开播</li>
          </ol>
        </div>

        <div class="stream-actions">
          <button class="btn-secondary" @click="streamInfoVisible = false">稍后设置</button>
          <button class="btn-glow" @click="goToLiveRoom">进入直播间</button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { listAllLiveRooms, createLiveRoom } from '@/api/liveRoom'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const rooms = ref([])
const activeCategory = ref('all')
const activeStatus = ref('all')
const createModalVisible = ref(false)
const newRoomTitle = ref('')
const creating = ref(false)

// 创建成功后显示推流信息
const streamInfoVisible = ref(false)
const createdRoom = ref(null)

const categories = ref([
  { id: 'all', name: '全部' },
  { id: 'music', name: '音乐' },
  { id: 'game', name: '游戏' },
  { id: 'talk', name: '聊天' },
  { id: 'dance', name: '舞蹈' },
  { id: 'tech', name: '科技' },
  { id: 'life', name: '生活' },
  { id: 'study', name: '学习' }
])

const statusFilters = ref([
  { value: 'all', label: '全部' },
  { value: 1, label: '直播中' },
  { value: 0, label: '未开播' }
])

const liveCount = computed(() => rooms.value.filter(r => r.status === 1).length)
const offlineCount = computed(() => rooms.value.filter(r => r.status === 0).length)

const filteredRooms = computed(() => {
  let list = rooms.value
  if (activeCategory.value !== 'all') {
    list = list.filter(r => r.category === activeCategory.value)
  }
  if (activeStatus.value !== 'all') {
    list = list.filter(r => r.status === activeStatus.value)
  }
  // 直播中的排前面
  return [...list].sort((a, b) => {
    if (a.status === 1 && b.status !== 1) return -1
    if (a.status !== 1 && b.status === 1) return 1
    return 0
  })
})

const formatViewCount = (count) => {
  if (!count) return '0'
  if (count >= 10000) return (count / 10000).toFixed(1) + '万'
  return String(count)
}

const fetchRooms = async () => {
  loading.value = true
  try {
    const res = await listAllLiveRooms()
    rooms.value = res || []
  } catch (e) {
    console.error('获取直播列表失败', e)
  } finally {
    loading.value = false
  }
}

const handleCreateRoom = () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    router.push('/login')
    return
  }
  newRoomTitle.value = ''
  createModalVisible.value = true
}

const handleCreateConfirm = async () => {
  const title = newRoomTitle.value.trim()
  if (!title) {
    message.warning('请输入直播间标题')
    return
  }
  creating.value = true
  try {
    const res = await createLiveRoom({ title })
    createModalVisible.value = false
    // 显示推流信息
    createdRoom.value = res
    streamInfoVisible.value = true
    // 刷新列表
    fetchRooms()
  } catch (e) {
    console.error('创建直播间失败', e)
  } finally {
    creating.value = false
  }
}

const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    message.success('已复制到剪贴板')
  }).catch(() => {
    message.error('复制失败，请手动复制')
  })
}

const goToLiveRoom = () => {
  streamInfoVisible.value = false
  router.push(`/live/${createdRoom.value.id}`)
}

onMounted(() => {
  fetchRooms()
})
</script>

<style scoped>
.live-home {
  max-width: 1400px;
  margin: 0 auto;
}

/* ===== Banner ===== */
.live-banner {
  position: relative;
  background: linear-gradient(135deg, #FB7299 0%, #ff6b9d 40%, #c96dd8 100%);
  border-radius: var(--radius-lg);
  padding: 44px 48px;
  overflow: hidden;
  margin-bottom: var(--space-6);
}

.banner-content {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.banner-title {
  font-size: 34px;
  font-weight: 800;
  color: white;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
  text-shadow: 0 2px 12px rgba(251, 114, 153, 0.3);
}

.banner-desc {
  font-size: var(--font-size-lg);
  color: rgba(255, 255, 255, 0.85);
  font-weight: 400;
}

.btn-glow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 28px;
  height: 44px;
  background: white;
  color: var(--color-primary);
  font-weight: 700;
  font-size: var(--font-size-base);
  border: none;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 4px 20px rgba(255, 255, 255, 0.3);
}

.btn-glow:hover {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 8px 30px rgba(255, 255, 255, 0.4);
}

.btn-glow:active {
  transform: translateY(0) scale(0.98);
}

.btn-glow.small {
  height: 36px;
  padding: 0 20px;
  font-size: var(--font-size-sm);
}

.banner-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
}

.circle-1 {
  width: 220px;
  height: 220px;
  top: -70px;
  right: 8%;
  animation: floatSlow 8s ease-in-out infinite;
}

.circle-2 {
  width: 140px;
  height: 140px;
  bottom: -40px;
  right: 22%;
  animation: floatSlow 6s ease-in-out infinite reverse;
}

.circle-3 {
  width: 90px;
  height: 90px;
  top: 15px;
  right: 4%;
  animation: floatSlow 10s ease-in-out infinite;
}

.decoration-wave {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40px;
  background: linear-gradient(transparent, rgba(255, 255, 255, 0.05));
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

/* ===== 筛选栏 ===== */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-5);
  gap: 16px;
  flex-wrap: wrap;
}

.category-list {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.category-tab {
  padding: 7px 18px;
  border: 1.5px solid transparent;
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.25s ease;
}

.category-tab:hover {
  color: var(--color-primary);
  border-color: rgba(251, 114, 153, 0.2);
  background: var(--color-primary-muted);
}

.category-tab.active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
  box-shadow: 0 2px 12px rgba(251, 114, 153, 0.3);
}

.status-filter {
  display: flex;
  gap: 6px;
  background: var(--bg-card);
  padding: 4px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-color);
}

.status-tab {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 14px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  font-weight: 500;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.25s ease;
}

.status-tab:hover {
  color: var(--text-primary);
}

.status-tab.active {
  background: var(--bg-elevated);
  color: var(--text-primary);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-dot.live {
  background: #fb7299;
  animation: dotPulse 1.5s ease-in-out infinite;
}

.status-dot.offline {
  background: var(--text-placeholder);
}

@keyframes dotPulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(251, 114, 153, 0.4); }
  50% { opacity: 0.7; box-shadow: 0 0 0 4px rgba(251, 114, 153, 0); }
}

/* ===== 区块标题 ===== */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-5);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--text-primary);
}

.title-icon {
  display: flex;
  align-items: center;
}

.section-stats {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: 600;
}

.stat-chip.live {
  background: rgba(251, 114, 153, 0.1);
  color: #fb7299;
}

.stat-chip.offline {
  background: var(--bg-hover);
  color: var(--text-secondary);
}

.chip-dot {
  width: 6px;
  height: 6px;
  background: #fb7299;
  border-radius: 50%;
  animation: dotPulse 1.5s ease-in-out infinite;
}

.room-total {
  font-size: var(--font-size-xs);
  color: var(--text-placeholder);
}

/* ===== 空状态 ===== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 72px 0;
  gap: 12px;
}

.empty-illustration {
  margin-bottom: 8px;
  opacity: 0.8;
}

.empty-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-secondary);
}

.empty-desc {
  font-size: var(--font-size-sm);
  color: var(--text-placeholder);
  margin-bottom: 8px;
}

/* ===== 直播间网格 ===== */
.live-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--card-gap);
}

/* ===== 直播间卡片 ===== */
.room-card {
  display: block;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid transparent;
}

.room-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 40px rgba(251, 114, 153, 0.12);
  border-color: rgba(251, 114, 153, 0.15);
}

.room-card.is-offline {
  opacity: 0.85;
}

.room-card.is-offline:hover {
  opacity: 1;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
  border-color: var(--border-color);
}

.card-cover {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--bg-hover);
  overflow: hidden;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.room-card:hover .card-cover img {
  transform: scale(1.06);
}

.cover-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.cover-placeholder.offline-cover {
  background: linear-gradient(135deg, #2d2d3f 0%, #1e1e2e 100%);
}

/* 状态标签 */
.live-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 700;
  border-radius: var(--radius-sm);
  letter-spacing: 0.3px;
  backdrop-filter: blur(8px);
}

.badge-live {
  background: rgba(251, 114, 153, 0.92);
  color: white;
  box-shadow: 0 2px 10px rgba(251, 114, 153, 0.4);
}

.badge-offline {
  background: rgba(30, 30, 46, 0.75);
  color: rgba(255, 255, 255, 0.7);
}

.live-dot {
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  animation: livePulse 1.5s ease-in-out infinite;
}

@keyframes livePulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}

.view-count {
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  color: white;
  font-size: 11px;
  font-weight: 500;
  border-radius: var(--radius-sm);
}

/* 未开播遮罩 */
.offline-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px 0 10px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.5));
  display: flex;
  align-items: center;
  justify-content: center;
}

.offline-overlay span {
  font-size: var(--font-size-xs);
  color: rgba(255, 255, 255, 0.6);
  font-weight: 500;
}

/* 卡片主体 */
.card-body {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
}

.card-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid transparent;
  transition: border-color 0.3s ease;
}

.room-card:hover .card-avatar.avatar-pulse {
  border-color: var(--color-primary);
}

.card-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.card-title {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-author {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

/* 骨架屏 */
.skeleton-card {
  pointer-events: none;
}

.skeleton-text {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

/* ===== 创建表单 ===== */
.create-form {
  padding: 8px 0;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
}

.form-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  background: var(--bg-secondary);
  outline: none;
  transition: border-color 0.25s ease;
}

.form-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(251, 114, 153, 0.1);
}

.form-hint {
  font-size: var(--font-size-xs);
  color: var(--text-placeholder);
  text-align: right;
}

/* ===== 推流信息弹窗 ===== */
.stream-info {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stream-info-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--color-primary-muted);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--color-primary);
  font-weight: 500;
}

.stream-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stream-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
}

.stream-value-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stream-value {
  flex: 1;
  padding: 10px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  font-family: 'Consolas', 'Monaco', monospace;
  word-break: break-all;
  line-height: 1.5;
}

.stream-key {
  user-select: all;
}

.copy-btn {
  padding: 10px 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.25s ease;
}

.copy-btn:hover {
  background: var(--color-primary-muted);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.stream-obs-guide {
  padding: 14px 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.guide-title {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.guide-list {
  margin: 0;
  padding-left: 20px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  line-height: 1.8;
}

.guide-list strong {
  color: var(--text-primary);
}

.stream-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 4px;
}

.btn-secondary {
  padding: 0 20px;
  height: 36px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.25s ease;
}

.btn-secondary:hover {
  background: var(--bg-hover);
}

/* ===== 响应式 ===== */
@media (max-width: 1200px) {
  .live-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .live-banner {
    padding: 28px 24px;
  }

  .banner-title {
    font-size: 24px;
  }

  .filter-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .live-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .banner-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .live-grid {
    grid-template-columns: 1fr;
  }
}
</style>
