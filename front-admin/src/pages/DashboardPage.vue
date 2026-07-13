<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h2 class="page-title">
        <span class="title-icon">📊</span>
        仪表盘
      </h2>
      <p class="page-subtitle">欢迎回来，管理员！</p>
    </div>

    <a-row :gutter="20" class="stats-row">
      <a-col :xs="24" :sm="24" :md="8">
        <div class="stat-card video-card">
          <div class="card-icon">
            <VideoCameraOutlined />
          </div>
          <div class="card-content">
            <div class="card-value">{{ stats.videoCount }}</div>
            <div class="card-label">视频总数</div>
          </div>
          <div class="card-decoration">🎵</div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="24" :md="8">
        <div class="stat-card category-card">
          <div class="card-icon">
            <TagsOutlined />
          </div>
          <div class="card-content">
            <div class="card-value">{{ stats.categoryCount }}</div>
            <div class="card-label">分类数量</div>
          </div>
          <div class="card-decoration">🏷️</div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="24" :md="8">
        <div class="stat-card pending-card">
          <div class="card-icon">
            <ClockCircleOutlined />
          </div>
          <div class="card-content">
            <div class="card-value">{{ stats.pendingCount }}</div>
            <div class="card-label">待审核投稿</div>
          </div>
          <div class="card-decoration">⏳</div>
        </div>
      </a-col>
    </a-row>

    <div class="welcome-section">
      <div class="welcome-card">
        <div class="welcome-content">
          <h3 class="welcome-title">管理后台控制台</h3>
          <p class="welcome-text">
            这里是云笺青墨的管理后台，你可以在这里管理视频、分类、评论和用户。
            点击左侧菜单开始操作吧！
          </p>
          <div class="welcome-tips">
            <div class="tip-item">
              <span class="tip-icon">💡</span>
              <span>定期检查待审核投稿</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">📈</span>
              <span>关注视频数据变化</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">👥</span>
              <span>管理用户评论互动</span>
            </div>
          </div>
        </div>
        <div class="welcome-decoration">
          <div class="deco-star">⭐</div>
          <div class="deco-heart">💖</div>
          <div class="deco-sparkle">✨</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { VideoCameraOutlined, TagsOutlined, ClockCircleOutlined } from '@ant-design/icons-vue'
import { getHotVideo } from '@/api/video'
import { getAllCategory } from '@/api/category'
import { getPendingSubmissions } from '@/api/submission'

const stats = reactive({
  videoCount: 0,
  categoryCount: 0,
  pendingCount: 0
})

onMounted(async () => {
  try {
    const [videoData, categoryData, pendingData] = await Promise.allSettled([
      getHotVideo({ pageNum: 1, pageSize: 1 }),
      getAllCategory(),
      getPendingSubmissions({ pageNum: 1, pageSize: 1 })
    ])
    if (videoData.status === 'fulfilled' && videoData.value) {
      stats.videoCount = videoData.value.total || 0
    }
    if (categoryData.status === 'fulfilled' && categoryData.value) {
      stats.categoryCount = categoryData.value.length || 0
    }
    if (pendingData.status === 'fulfilled' && pendingData.value) {
      stats.pendingCount = pendingData.value.total || 0
    }
  } catch (e) {
    // partial failures are acceptable
  }
})
</script>

<style scoped>
.dashboard-page {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 28px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 6px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-icon {
  font-size: 26px;
}

.page-subtitle {
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
}

.stats-row {
  margin-bottom: 28px;
}

.stat-card {
  background: #fff;
  border-radius: 18px;
  padding: 24px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 16px rgba(255, 182, 193, 0.12);
  transition: all 0.3s ease;
  margin-bottom: 20px;
  border: 1px solid rgba(255, 182, 193, 0.15);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 28px rgba(255, 182, 193, 0.2);
}

.video-card {
  background: linear-gradient(135deg, #fff5f7 0%, #ffe8ee 100%);
  border: 1px solid rgba(255, 133, 162, 0.2);
}

.category-card {
  background: linear-gradient(135deg, #fff0f3 0%, #ffe4ea 100%);
  border: 1px solid rgba(255, 92, 141, 0.2);
}

.pending-card {
  background: linear-gradient(135deg, #fff8f9 0%, #ffeff2 100%);
  border: 1px solid rgba(255, 182, 193, 0.25);
}

.card-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
  margin-bottom: 16px;
}

.video-card .card-icon {
  background: linear-gradient(135deg, #ff85a2 0%, #ff6b9d 100%);
  box-shadow: 0 4px 14px rgba(255, 107, 157, 0.35);
}

.category-card .card-icon {
  background: linear-gradient(135deg, #ff5c8d 0%, #ff4081 100%);
  box-shadow: 0 4px 14px rgba(255, 64, 129, 0.35);
}

.pending-card .card-icon {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%);
  box-shadow: 0 4px 14px rgba(255, 92, 141, 0.35);
}

.card-content {
  position: relative;
  z-index: 1;
}

.card-value {
  font-size: 32px;
  font-weight: 700;
  color: #374151;
  margin-bottom: 4px;
}

.card-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.card-decoration {
  position: absolute;
  right: 16px;
  bottom: 16px;
  font-size: 40px;
  opacity: 0.25;
}

/* 欢迎区域 */
.welcome-section {
  margin-top: 8px;
}

.welcome-card {
  background: linear-gradient(135deg, #fff5f7 0%, #fff0f3 50%, #fff8f9 100%);
  border-radius: 18px;
  padding: 32px;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 182, 193, 0.2);
}

.welcome-content {
  position: relative;
  z-index: 1;
}

.welcome-title {
  font-size: 20px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 12px;
}

.welcome-text {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.7;
  margin: 0 0 20px;
}

.welcome-tips {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  padding: 10px 18px;
  border-radius: 20px;
  font-size: 13px;
  color: #6b7280;
  border: 1px solid rgba(255, 182, 193, 0.15);
}

.tip-icon {
  font-size: 16px;
}

.welcome-decoration {
  position: absolute;
  top: 20px;
  right: 30px;
  display: flex;
  gap: 12px;
}

.deco-star {
  font-size: 28px;
  animation: twinkle 2s ease-in-out infinite;
}

.deco-heart {
  font-size: 26px;
  animation: pulse 2s ease-in-out infinite 0.3s;
}

.deco-sparkle {
  font-size: 28px;
  animation: sparkle 2.5s ease-in-out infinite 0.6s;
}

@keyframes twinkle {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(0.9); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

@keyframes sparkle {
  0%, 100% { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(180deg) scale(1.08); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-title {
    font-size: 20px;
  }

  .stat-card {
    margin-bottom: 16px;
  }

  .card-value {
    font-size: 28px;
  }

  .welcome-card {
    padding: 24px;
  }

  .welcome-tips {
    flex-direction: column;
  }

  .welcome-decoration {
    display: none;
  }
}
</style>
