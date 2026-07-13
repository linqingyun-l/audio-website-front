<template>
  <div class="search-page">
    <!-- Search Header -->
    <header class="search-header">
      <div class="search-box">
        <input
          v-model="searchText"
          type="text"
          class="search-input"
          placeholder="搜索音频、用户"
          @keyup.enter="onSearch"
        />
        <button class="search-btn" @click="onSearch" aria-label="搜索">
          <SearchOutlined />
        </button>
      </div>
    </header>

    <!-- Search Content -->
    <main class="search-content" role="main">
      <!-- Category Tabs -->
      <div class="category-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="['tab-item', { active: activeTab === tab.key }]"
          @click="switchTab(tab.key)"
        >
          {{ tab.label }}
        </button>
        <span class="tab-result-count" v-if="searchText && !loading">
          找到{{ total }}个结果
        </span>
      </div>

      <!-- Sort Filter Bar -->
      <div class="filter-bar" v-if="activeTab === 'audio'">
        <button
          v-for="filter in sortFilters"
          :key="filter.key"
          :class="['filter-item', { active: sortType === filter.key }]"
          @click="changeSort(filter.key)"
        >
          {{ filter.label }}
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-container" role="status" aria-live="polite">
        <a-spin size="large" />
      </div>

      <!-- Audio Results Grid -->
      <div v-else-if="activeTab === 'audio' && audioResults.length" class="video-grid">
        <div
          v-for="audio in audioResults"
          :key="audio.videoId"
          class="video-card"
        >
          <!-- Cover -->
          <button
            type="button"
            class="cover-wrapper"
            @click="goToDetail(audio.videoId)"
            :aria-label="`播放 ${audio.videoName}`"
          >
            <img
              :src="audio.videoCover || defaultCover"
              :alt="audio.videoName"
              class="cover-img"
              loading="lazy"
            />
            <div class="cover-mask" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="white">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
            <span class="duration-badge" v-if="audio.duration">{{ formatDuration(audio.duration) }}</span>
            <div class="cover-stats">
              <span class="cover-stat">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                {{ formatCount(audio.playCount) }}
              </span>
              <span class="cover-stat">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
                {{ formatCount(audio.danmakuCount || 0) }}
              </span>
            </div>
          </button>

          <!-- Info -->
          <div class="card-info">
            <button
              type="button"
              class="card-title"
              @click="goToDetail(audio.videoId)"
              v-html="audio.videoName"
            ></button>
            <div class="card-meta">
              <button
                type="button"
                class="card-author"
                @click="goToUser(audio.userInfo?.userId)"
              >
                {{ audio.userInfo?.nickName }}
              </button>
              <span class="card-date" v-if="audio.createTime">{{ formatDate(audio.createTime) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- User Results -->
      <div v-else-if="activeTab === 'user' && userResults.length" class="user-grid">
        <div
          v-for="user in userResults"
          :key="user.id"
          class="user-card"
        >
          <button
            type="button"
            class="user-avatar-btn"
            @click="goToUser(user.id)"
          >
            <a-avatar :src="user.avatar" :size="72">
              <template #icon><UserOutlined /></template>
            </a-avatar>
          </button>
          <div class="user-info">
            <button
              type="button"
              class="user-name"
              @click="goToUser(user.id)"
            >
              {{ user.username }}
            </button>
            <p class="user-intro">{{ user.intro || '暂无简介' }}</p>
            <div class="user-stats">
              <span class="stat-item">
                <span class="stat-value">{{ user.audioCount || 0 }}</span>
                <span class="stat-label">作品</span>
              </span>
              <span class="stat-item">
                <span class="stat-value">{{ formatCount(user.fansCount || 0) }}</span>
                <span class="stat-label">粉丝</span>
              </span>
            </div>
          </div>
          <a-button
            v-if="!isOwnUser(user.id)"
            :type="user.isFollowing ? 'default' : 'primary'"
            size="small"
            class="follow-btn"
            @click.stop="toggleFollow(user)"
          >
            {{ user.isFollowing ? '已关注' : '关注' }}
          </a-button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!loading && searchText" class="empty-state" role="status">
        <SearchOutlined class="empty-icon" />
        <p class="empty-title">{{ activeTab === 'audio' ? '未找到相关音频' : '未找到相关用户' }}</p>
        <p class="empty-desc">试试其他关键词</p>
      </div>

      <!-- Pagination -->
      <div v-if="!loading && total > pageSize" class="pagination" role="navigation">
        <a-pagination
          v-model:current="currentPage"
          :total="total"
          :page-size="pageSize"
          :show-quick-jumper="true"
          @change="onPageChange"
        />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchVideoByName } from '@/api/video'
import { SearchOutlined, UserOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

const searchText = ref('')
const activeTab = ref('audio')
const sortType = ref('default')
const audioResults = ref([])
const userResults = ref([])
const loading = ref(false)
const currentPage = ref(1)
const total = ref(0)
const pageSize = ref(20)

const defaultCover = 'https://picsum.photos/400/250?random='

const tabs = [
  { key: 'audio', label: '综合' },
  { key: 'user', label: '用户' }
]

// 后端searchVideoByName仅支持三种排序：
// orderType=null -> createTime降序（默认）
// orderType=0    -> createTime升序（最早发布）
// orderType=1    -> playCount降序（最多播放）
const sortFilters = [
  { key: 'default', label: '综合排序', orderType: undefined },
  { key: 'playCount', label: '最多播放', orderType: 1 },
  { key: 'newest', label: '最新发布', orderType: undefined },
  { key: 'oldest', label: '最早发布', orderType: 0 }
]

const formatCount = (count) => {
  if (!count && count !== 0) return '0'
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

const formatDuration = (seconds) => {
  if (!seconds) return ''
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  return `${d.getMonth() + 1}-${d.getDate().toString().padStart(2, '0')}`
}

const isOwnUser = (userId) => {
  const currentUserId = localStorage.getItem('userId')
  return String(userId) === String(currentUserId)
}

const goToDetail = (id) => {
  router.push(`/audio/${id}`)
}

const goToUser = (id) => {
  router.push(`/user/${id}`)
}

const toggleFollow = (user) => {
  user.isFollowing = !user.isFollowing
  user.fansCount = (user.fansCount || 0) + (user.isFollowing ? 1 : -1)
}

const switchTab = (key) => {
  activeTab.value = key
  currentPage.value = 1
  loadSearchResults()
}

const changeSort = (key) => {
  sortType.value = key
  currentPage.value = 1
  loadSearchResults()
}

const onSearch = () => {
  if (!searchText.value?.trim()) {
    audioResults.value = []
    userResults.value = []
    total.value = 0
    return
  }
  currentPage.value = 1
  sortType.value = 'default'
  loadSearchResults()
}

const onPageChange = (page) => {
  currentPage.value = page
  loadSearchResults()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const loadSearchResults = async () => {
  if (!searchText.value?.trim()) return

  loading.value = true
  const keyword = searchText.value.trim()

  try {
    if (activeTab.value === 'audio') {
      // 从排序筛选器中取对应的 orderType
      const currentFilter = sortFilters.find(f => f.key === sortType.value)
      const orderType = currentFilter?.orderType

      const res = await searchVideoByName({
        videoName: keyword,
        highlight: true,
        orderType,
        pageNum: currentPage.value,
        pageSize: pageSize.value
      })
      audioResults.value = res || []
      // ES返回平铺列表，无total字段：当前页结果数等于pageSize则假设还有下一页
      const resultCount = res?.length || 0
      if (resultCount === pageSize.value) {
        total.value = currentPage.value * pageSize.value + 1
      } else {
        total.value = (currentPage.value - 1) * pageSize.value + resultCount
      }
    } else {
      // 用户搜索后端暂未实现
      userResults.value = []
      total.value = 0
    }
  } catch {
    audioResults.value = []
    userResults.value = []
    total.value = 0
  }

  loading.value = false
}

watch(
  () => route.query.q,
  (newQuery) => {
    if (newQuery && newQuery !== searchText.value) {
      searchText.value = newQuery
      loadSearchResults()
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (route.query.q) {
    searchText.value = route.query.q
    loadSearchResults()
  }
})
</script>

<style scoped>
.search-page {
  padding: var(--space-lg) 0;
  padding-bottom: calc(100px + var(--space-xl));
  min-height: 100vh;
}

/* ==========================================================================
   Search Header
   ========================================================================== */

.search-header {
  max-width: 720px;
  margin: 0 auto var(--space-lg);
  padding: 0 var(--space-lg);
}

.search-box {
  display: flex;
  align-items: center;
  background: var(--bg-secondary);
  border-radius: var(--radius-full);
  padding: 0 6px 0 20px;
  height: 48px;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.search-box:focus-within {
  background: white;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(251, 114, 153, 0.12);
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 15px;
  color: var(--text-primary);
  outline: none;
  height: 100%;
}

.search-input::placeholder {
  color: var(--text-placeholder);
}

.search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-full);
  cursor: pointer;
  font-size: 16px;
  transition: background 0.2s;
  flex-shrink: 0;
}

.search-btn:hover {
  background: var(--color-primary-hover);
}

/* ==========================================================================
   Search Content
   ========================================================================== */

.search-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-lg);
}

/* ==========================================================================
   Category Tabs
   ========================================================================== */

.category-tabs {
  display: flex;
  align-items: center;
  gap: 0;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: var(--space-md);
}

.tab-item {
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary);
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  bottom: -1px;
}

.tab-item:hover {
  color: var(--text-primary);
}

.tab-item.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
  font-weight: 600;
}

.tab-result-count {
  margin-left: auto;
  font-size: 13px;
  color: var(--text-placeholder);
}

/* ==========================================================================
   Filter Bar
   ========================================================================== */

.filter-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: var(--space-lg);
}

.filter-item {
  padding: 6px 16px;
  font-size: 13px;
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border: none;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.2s;
}

.filter-item:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.filter-item.active {
  color: white;
  background: var(--color-primary);
}

/* ==========================================================================
   Loading
   ========================================================================== */

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* ==========================================================================
   Video Grid
   ========================================================================== */

.video-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md) var(--space-lg);
}

.video-card {
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: transform 0.2s;
}

.video-card:hover {
  transform: translateY(-2px);
}

/* Cover */
.cover-wrapper {
  position: relative;
  display: block;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: var(--radius-md);
  overflow: hidden;
  aspect-ratio: 16 / 10;
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s;
}

.cover-wrapper:hover .cover-img {
  transform: scale(1.05);
}

.cover-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
  opacity: 0;
  transition: opacity 0.2s;
}

.cover-wrapper:hover .cover-mask {
  opacity: 1;
}

.duration-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
  padding: 2px 6px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.cover-stats {
  position: absolute;
  bottom: 8px;
  left: 8px;
  display: flex;
  gap: 10px;
  pointer-events: none;
}

.cover-stat {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

/* Card Info */
.card-info {
  padding: 10px 2px 4px;
}

.card-title {
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: none;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  line-height: 1.4;
  margin-bottom: 6px;
  /* 2 lines max */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-all;
}

.card-title:hover {
  color: var(--color-primary);
}

.card-title :deep(em) {
  color: var(--color-primary);
  font-style: normal;
  font-weight: 600;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-author {
  padding: 0;
  border: none;
  background: none;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.2s;
}

.card-author:hover {
  color: var(--color-primary);
}

.card-date {
  font-size: 12px;
  color: var(--text-placeholder);
}

/* ==========================================================================
   User Grid
   ========================================================================== */

.user-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.user-card {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-md);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  transition: all 0.2s;
}

.user-card:hover {
  border-color: var(--border-hover);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.user-avatar-btn {
  flex-shrink: 0;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: var(--radius-full);
}

.user-avatar-btn:hover {
  opacity: 0.85;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  padding: 0;
  border: none;
  background: none;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  margin-bottom: 4px;
}

.user-name:hover {
  color: var(--color-primary);
}

.user-intro {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-stats {
  display: flex;
  gap: var(--space-lg);
}

.stat-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.stat-value {
  font-weight: 600;
  color: var(--text-primary);
}

.follow-btn {
  flex-shrink: 0;
}

/* ==========================================================================
   Empty State
   ========================================================================== */

.empty-state {
  text-align: center;
  padding: 80px 0;
}

.empty-icon {
  font-size: 56px;
  color: var(--text-placeholder);
  margin-bottom: var(--space-md);
  opacity: 0.5;
}

.empty-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
}

/* ==========================================================================
   Pagination
   ========================================================================== */

.pagination {
  margin-top: var(--space-xl);
  display: flex;
  justify-content: center;
}

/* ==========================================================================
   Responsive
   ========================================================================== */

@media (max-width: 1200px) {
  .video-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .video-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-sm) var(--space-md);
  }

  .category-tabs {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .tab-item {
    padding: 10px 16px;
    font-size: 14px;
    white-space: nowrap;
  }

  .filter-bar {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 4px;
  }

  .filter-item {
    white-space: nowrap;
  }

  .user-card {
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .video-grid {
    grid-template-columns: 1fr;
  }
}
</style>
