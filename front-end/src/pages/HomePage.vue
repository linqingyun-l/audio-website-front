<template>
  <div class="home-page">
    <!-- 分类导航栏 -->
    <nav class="channel-nav">
      <div class="channel-inner">
        <div class="channel-list">
          <router-link v-for="cat in channelCategories" :key="cat.categoryId" :to="{ path: '/', query: { category: cat.categoryId } }"
            class="channel-item" :class="{ active: activeCategory === cat.categoryId }"
            @click.prevent="filterByCategory(cat.categoryId)">
            {{ cat.categoryName }}
          </router-link>
          <span class="channel-more">
            <router-link to="/search" class="more-link">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path
                  d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
              </svg>
              更多
            </router-link>
          </span>
        </div>
      </div>
    </nav>

    <!-- 主内容区 -->
    <div class="page-content">
      <main class="main-area">

        <!-- ==================== 热门推荐区 ==================== -->
        <section class="section hot-section">
          <div class="section-hd">
            <div class="section-title">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" class="title-icon hot-icon">
                <path
                  d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z" />
              </svg>
              热门推荐
            </div>
          </div>

          <!-- 骨架屏 -->
          <div v-if="hotLoading" class="hot-layout">
            <div class="hot-carousel sk-card">
              <div class="sk-cover sk-cover-carousel"></div>
            </div>
            <div class="hot-side-area">
              <div class="hot-side-grid">
                <div v-for="i in 6" :key="i" class="side-card sk-card">
                  <div class="sk-cover"></div>
                  <div class="sk-info">
                    <div class="sk-title"></div>
                    <div class="sk-meta"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 内容：左侧轮播 + 右侧卡片网格 -->
          <div v-else class="hot-layout">
            <!-- 左侧轮播（前5个视频） -->
            <div class="hot-carousel">
              <div class="carousel-viewport">
                <div class="carousel-track" :style="{ transform: `translateX(-${carouselIndex * 100}%)` }">
                  <div v-for="video in carouselVideos" :key="video.videoId" class="carousel-slide">
                    <router-link :to="`/audio/${video.videoId}`" class="carousel-card">
                      <div class="carousel-cover">
                        <img :src="video.videoCover || defaultCover" :alt="video.videoName" />
                        <!-- 信息覆盖层 -->
                        <div class="carousel-info-overlay">
                          <h3 class="carousel-title">{{ video.videoName }}</h3>
                          <div class="carousel-meta">
                            <span class="card-up">
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                                <path
                                  d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                              </svg>
                              {{ video.upInfo?.nickName }}
                            </span>
                            <span class="card-stats">
                              <span class="stat">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                                {{ formatNum(video.playCount) }}
                              </span>
                              <span class="stat">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                                  <path
                                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                </svg>
                                {{ formatNum(video.likeCount) }}
                              </span>
                            </span>
                          </div>
                        </div>
                        <span class="card-time">{{ formatDuration(video.duration) }}</span>
                      </div>
                    </router-link>
                  </div>
                </div>
              </div>
              <!-- 轮播指示器 -->
              <div class="carousel-dots" v-if="carouselVideos.length > 1">
                <button v-for="(_, i) in carouselVideos" :key="i" class="dot" :class="{ active: carouselIndex === i }"
                  @click="carouselIndex = i"></button>
              </div>
              <!-- 轮播箭头 -->
              <button class="carousel-arrow prev" @click="prevSlide" v-if="carouselVideos.length > 1">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
                </svg>
              </button>
              <button class="carousel-arrow next" @click="nextSlide" v-if="carouselVideos.length > 1">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                </svg>
              </button>
            </div>

            <!-- 右侧区域：卡片网格 + 换一换按钮 -->
            <div class="hot-side-area">
              <div class="hot-side-grid">
                <router-link v-for="video in sideVideos" :key="video.videoId" :to="`/audio/${video.videoId}`" class="side-card">
                  <div class="side-card-pic">
                    <img :src="video.videoCover || defaultCover" :alt="video.videoName" loading="lazy" />
                    <span class="card-time">{{ formatDuration(video.duration) }}</span>
                  </div>
                  <div class="side-card-info">
                    <h4 class="side-card-title">{{ video.videoName }}</h4>
                    <div class="side-card-meta">
                      <span class="card-up">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path
                            d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                        {{ video.upInfo?.nickName }}
                      </span>
                      <span class="card-stats">
                        <span class="stat">
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          {{ formatNum(video.playCount) }}
                        </span>
                        <span class="stat">
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                            <path
                              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                          {{ formatNum(video.likeCount) }}
                        </span>
                      </span>
                    </div>
                  </div>
                </router-link>
              </div>
              <!-- 换一换按钮（右侧竖排） -->
              <button v-if="allHotVideos.length > 11" class="change-side-btn" @click="changeSidePage" title="换一换">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path
                    d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
                </svg>
                <span>换一换</span>
              </button>
            </div>
          </div>
        </section>

        <!-- ==================== 最新视频区 ==================== -->
        <section class="section normal-section">
          <div class="section-hd">
            <div class="section-title">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" class="title-icon">
                <path
                  d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z" />
              </svg>
              最新发布
            </div>
            <router-link to="/search" class="section-more">
              查看更多
              <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
              </svg>
            </router-link>
          </div>

          <!-- 骨架屏 -->
          <div v-if="normalLoading" class="video-grid">
            <div v-for="i in 8" :key="i" class="video-card sk-card">
              <div class="sk-cover"></div>
              <div class="sk-info">
                <div class="sk-title"></div>
                <div class="sk-meta"></div>
              </div>
            </div>
          </div>

          <!-- 网格 -->
          <ul v-else class="video-grid">
            <li v-for="audio in normalVideos" :key="audio.videoId" class="video-card">
              <router-link :to="`/audio/${audio.videoId}`" class="card-wrap">
                <div class="card-pic">
                  <img :src="audio.videoCover || defaultCover" :alt="audio.videoName" loading="lazy" />
                  <div class="card-overlay">
                    <svg viewBox="0 0 24 24" width="32" height="32" fill="white">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <span class="card-time">{{ formatDuration(audio.duration) }}</span>
                </div>
                <div class="card-info">
                  <h4 class="card-title">{{ audio.videoName }}</h4>
                  <div class="card-details">
                    <span class="card-up">
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                        <path
                          d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                      {{ audio.userInfo?.nickName }}
                    </span>
                    <span class="card-stats">
                      <span class="stat">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                        {{ formatNum(audio.playCount) }}
                      </span>
                      <span class="stat">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path
                            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        {{ formatNum(audio.likeCount) }}
                      </span>
                    </span>
                  </div>
                </div>
              </router-link>
            </li>
          </ul>

          <!-- 加载更多 -->
          <div v-if="normalVideos.length > 0" class="load-more">
            <button class="load-more-btn" @click="loadMoreVideos" :disabled="noMore">
              {{ noMore ? '没有更多了' : (loadMoreLoading ? '加载中...' : '加载更多') }}
            </button>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { getHotVideo, getVideoByCategory, getNewVideo } from '@/api/video'
import { getAllCategory } from '@/api/category'

const route = useRoute()

/* ==================== 数据 ==================== */
const allHotVideos = ref([])
const normalVideos = ref([])
const hotLoading = ref(true)
const normalLoading = ref(true)
const loadMoreLoading = ref(false)
const noMore = ref(false)
const currentPage = ref(1)
const activeCategory = ref('all')
const channelCategories = ref([])

// 轮播
const carouselIndex = ref(0)
let carouselTimer = null

// 右侧分页
const sidePage = ref(0)

const defaultCover = 'https://picsum.photos/280/158?random='

/* ==================== 计算属性 ==================== */
// 轮播视频：前5个
const carouselVideos = computed(() => allHotVideos.value.slice(0, 5))

// 右侧视频：第6个开始，每页6个（2行x3列）
const sideVideos = computed(() => {
  const start = 5 + sidePage.value * 6
  return allHotVideos.value.slice(start, start + 6)
})

/* ==================== 工具函数 ==================== */
const formatNum = (num) => {
  if (!num) return '0'
  if (num >= 10000) return (num / 10000).toFixed(1) + '万'
  return num.toString()
}

const formatDuration = (seconds) => {
  if (!seconds) return ''
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

/* ==================== 轮播控制 ==================== */
const nextSlide = () => {
  const len = carouselVideos.value.length
  if (len === 0) return
  carouselIndex.value = (carouselIndex.value + 1) % len
}

const prevSlide = () => {
  const len = carouselVideos.value.length
  if (len === 0) return
  carouselIndex.value = (carouselIndex.value - 1 + len) % len
}

const startCarouselTimer = () => {
  stopCarouselTimer()
  carouselTimer = setInterval(nextSlide, 4000)
}

const stopCarouselTimer = () => {
  if (carouselTimer) {
    clearInterval(carouselTimer)
    carouselTimer = null
  }
}

/* ==================== 数据加载 ==================== */
const loadHotVideos = async () => {
  hotLoading.value = true
  sidePage.value = 0
  carouselIndex.value = 0
  try {
    const res = await getHotVideo({ pageNum: 1, pageSize: 15 })
    allHotVideos.value = res?.records || []
  } catch {
    allHotVideos.value = []
  }
  hotLoading.value = false
  if (allHotVideos.value.length > 0) startCarouselTimer()
}

const loadNormalVideos = async (page = 1, append = false) => {
  if (page === 1) normalLoading.value = true
  else loadMoreLoading.value = true

  try {
    const params = { pageNum: page, pageSize: 12 }
    if (activeCategory.value && activeCategory.value !== 'all') {
      params.categoryId = activeCategory.value
    }
    const res = activeCategory.value && activeCategory.value !== 'all'
      ? await getVideoByCategory(params)
      : await getNewVideo(params)
    const list = res?.records || []
    if (append) {
      normalVideos.value = [...normalVideos.value, ...list]
    } else {
      normalVideos.value = list
    }
    const totalRecords = res?.total || 0
    if (normalVideos.value.length >= totalRecords || list.length < 12) noMore.value = true
  } catch {
    if (!append) normalVideos.value = []
    noMore.value = true
  }
  normalLoading.value = false
  loadMoreLoading.value = false
}

const loadCategories = async () => {
  try {
    const res = await getAllCategory()
    channelCategories.value = [
      { categoryId: 'all', categoryName: '全部' },
      ...(res || [])
    ]
  } catch {
    channelCategories.value = [
      { categoryId: 'all', categoryName: '全部' },
      { categoryId: 1, categoryName: '动画' },
      { categoryId: 2, categoryName: '音乐' },
      { categoryId: 3, categoryName: '演讲' },
      { categoryId: 4, categoryName: '游戏' },
      { categoryId: 5, categoryName: '科技' }
    ]
  }
}

/* ==================== 交互 ==================== */
const changeSidePage = () => {
  const maxPage = Math.ceil((allHotVideos.value.length - 5) / 6) - 1
  sidePage.value = sidePage.value >= maxPage ? 0 : sidePage.value + 1
}

const loadMoreVideos = () => {
  if (noMore.value || loadMoreLoading.value) return
  currentPage.value++
  loadNormalVideos(currentPage.value, true)
}

const filterByCategory = (catId) => {
  activeCategory.value = catId
  currentPage.value = 1
  noMore.value = false
  loadNormalVideos(1, false)
}

onMounted(() => {
  // 从 URL 读取初始分类
  const initCategory = route.query.category
  if (initCategory) {
    activeCategory.value = String(initCategory)
  }
  loadHotVideos()
  loadNormalVideos()
  loadCategories()
})

// 监听 URL 分类参数变化（从顶部导航栏点击时）
watch(
  () => route.query.category,
  (newCat) => {
    if (newCat && String(newCat) !== String(activeCategory.value)) {
      activeCategory.value = String(newCat)
      currentPage.value = 1
      noMore.value = false
      loadNormalVideos(1, false)
    } else if (!newCat && activeCategory.value !== 'all') {
      activeCategory.value = 'all'
      currentPage.value = 1
      noMore.value = false
      loadNormalVideos(1, false)
    }
  }
)

onBeforeUnmount(() => {
  stopCarouselTimer()
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

/* ==========================================================================
   Channel Nav
   ========================================================================== */

.channel-nav {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: var(--navbar-height);
  z-index: 90;
}

.channel-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 24px;
  height: 44px;
  display: flex;
  align-items: center;
}

.channel-list {
  display: flex;
  align-items: center;
  overflow-x: auto;
  scrollbar-width: none;
}

.channel-list::-webkit-scrollbar {
  display: none;
}

.channel-item {
  flex-shrink: 0;
  padding: 0 12px;
  height: 44px;
  display: flex;
  align-items: center;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
  position: relative;
  transition: color var(--duration-fast);
}

.channel-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: var(--color-primary);
  transition: all var(--duration-fast);
  transform: translateX(-50%);
}

.channel-item:hover {
  color: var(--text-primary);
}

.channel-item.active {
  color: var(--color-primary);
  font-weight: 600;
}

.channel-item.active::after {
  width: 24px;
}

.channel-more {
  flex-shrink: 0;
  padding-left: 8px;
}

.more-link {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px;
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  text-decoration: none;
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast);
}

.more-link:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

/* ==========================================================================
   Page Content
   ========================================================================== */

.page-content {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 20px 24px 80px;
}

.main-area {
  width: 100%;
}

/* ==========================================================================
   Section Common
   ========================================================================== */

.section {
  margin-bottom: 32px;
}

.section-hd {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
}

.title-icon {
  color: var(--text-secondary);
}

.hot-icon {
  color: #FF6633;
}

.section-more {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  text-decoration: none;
  border-radius: var(--radius-md);
  transition: all var(--duration-fast);
}

.section-more:hover {
  background: var(--bg-hover);
  color: var(--color-primary);
}

/* ==========================================================================
   Hot Section - 热门推荐（左轮播 + 右卡片网格）
   ========================================================================== */

.hot-layout {
  display: grid;
  grid-template-columns: 550px 1fr;
  gap: 14px;
  height: 400px;
}

/* ---------- 轮播 ---------- */
.hot-carousel {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #000;
}

.carousel-viewport {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.carousel-track {
  display: flex;
  height: 100%;
  transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);
}

.carousel-slide {
  min-width: 100%;
  height: 100%;
}

.carousel-card {
  display: block;
  width: 100%;
  height: 100%;
  text-decoration: none;
}

.carousel-cover {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.carousel-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease-out);
}

.hot-carousel:hover .carousel-cover img {
  transform: scale(1.04);
}

/* 轮播信息覆盖层（底部渐变） */
.carousel-info-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24px 14px 10px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  z-index: 2;
}

.carousel-title {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: #fff;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 4px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.carousel-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.carousel-meta .card-up {
  color: rgba(255, 255, 255, 0.8);
}

.carousel-meta .stat {
  color: rgba(255, 255, 255, 0.7);
}

.card-time {
  position: absolute;
  bottom: 8px;
  right: 8px;
  padding: 2px 6px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  font-size: var(--font-size-xs);
  border-radius: var(--radius-sm);
  z-index: 3;
}

.card-up {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.card-stats {
  display: flex;
  gap: 10px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: var(--font-size-xs);
  color: var(--text-disabled);
}

/* 轮播指示器 */
.carousel-dots {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 6px;
  z-index: 5;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: all var(--duration-fast);
  padding: 0;
}

.dot.active {
  background: white;
  width: 16px;
  border-radius: 4px;
}

/* 轮播箭头 */
.carousel-arrow {
  position: absolute;
  top: 40%;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.4);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: all var(--duration-fast);
  z-index: 5;
}

.hot-carousel:hover .carousel-arrow {
  opacity: 1;
}

.carousel-arrow:hover {
  background: var(--color-primary);
}

.carousel-arrow.prev {
  left: 8px;
}

.carousel-arrow.next {
  right: 8px;
}

/* ---------- 右侧区域 ---------- */
.hot-side-area {
  display: flex;
  gap: 8px;
  overflow: hidden;
  align-items: stretch;
}

.hot-side-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 6px 10px;
  overflow: hidden;
}

/* 右侧卡片 */
.side-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  overflow: hidden;
  text-decoration: none;
  transition: transform var(--duration-fast) var(--ease-out);
}

.side-card:hover {
  transform: translateY(-2px);
}

.side-card-pic {
  position: relative;
  aspect-ratio: 22 / 9;
  overflow: hidden;
  background: var(--bg-secondary);
  flex-shrink: 0;
}

.side-card-pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-normal) var(--ease-out);
}

.side-card:hover .side-card-pic img {
  transform: scale(1.05);
}

.side-card-info {
  padding: 6px 8px 6px;
  flex: 1;
  min-height: 42px;
}

.side-card-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 3px;
}

.side-card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.side-card-meta .card-up {
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.side-card-meta .card-stats {
  display: flex;
  gap: 8px;
}

.side-card-meta .stat {
  font-size: 11px;
  white-space: nowrap;
}

/* 换一换按钮（右侧竖排） */
.change-side-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 32px;
  height: 120px;
  flex-shrink: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 10px;
  cursor: pointer;
  transition: all var(--duration-fast);
}

.change-side-btn:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background: var(--bg-hover);
}

.change-side-btn span {
  writing-mode: vertical-rl;
  letter-spacing: 2px;
}

/* ==========================================================================
   Video Card - 视频卡片（统一样式）
   ========================================================================== */

.video-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: transform var(--duration-fast) var(--ease-out);
  text-decoration: none;
}

.video-card:hover {
  transform: translateY(-2px);
}

.card-wrap {
  display: block;
  text-decoration: none;
}

.card-pic {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-secondary);
}

.card-pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-normal) var(--ease-out);
}

.video-card:hover .card-pic img {
  transform: scale(1.05);
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast);
}

.video-card:hover .card-overlay {
  opacity: 1;
}

.card-info {
  padding: 8px 10px;
}

.card-title {
  font-size: var(--font-size-xs);
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 4px;
}

.card-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.card-details .card-up {
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-details .card-stats {
  justify-content: flex-start;
}

.card-details .stat {
  font-size: 11px;
}

/* ==========================================================================
   Normal Section - 最新发布
   ========================================================================== */

.video-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  list-style: none;
  padding: 0;
  margin: 0;
}

/* ==========================================================================
   Load More
   ========================================================================== */

.load-more {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

.load-more-btn {
  padding: 8px 32px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--duration-fast);
}

.load-more-btn:hover:not(:disabled) {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.load-more-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* ==========================================================================
   Skeleton
   ========================================================================== */

.sk-card {
  pointer-events: none;
}

.sk-cover {
  aspect-ratio: 16 / 10;
  background: var(--bg-secondary);
}

.sk-cover-carousel {
  width: 100%;
  height: 100%;
}

.sk-info {
  padding: 10px;
}

.sk-title {
  height: 14px;
  width: 80%;
  border-radius: var(--radius-sm);
  margin-bottom: 6px;
  background: var(--bg-secondary);
}

.sk-meta {
  height: 10px;
  width: 50%;
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
}

/* ==========================================================================
   Responsive
   ========================================================================== */

@media (max-width: 1200px) {
  .hot-layout {
    grid-template-columns: 42% 1fr;
  }
}

@media (max-width: 900px) {
  .hot-layout {
    grid-template-columns: 1fr;
    height: auto;
  }

  .hot-carousel {
    height: 240px;
  }

  .hot-side-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .video-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .page-content {
    padding: 12px 16px 60px;
  }

  .video-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .hot-side-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .change-side-btn {
    display: none;
  }
}
</style>
