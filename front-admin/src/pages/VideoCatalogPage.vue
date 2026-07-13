<template>
  <div class="catalog-page">
    <div class="page-header">
      <h2 class="page-title">
        <span class="title-icon">🎬</span>
        视频管理
      </h2>
    </div>

    <div class="search-section">
      <div class="search-card">
        <div class="search-row">
          <a-input
            v-model:value="searchVideoName"
            placeholder="输入视频名称搜索"
            allow-clear
            class="cute-input search-input"
            @pressEnter="handleSearch"
          />
          <a-button type="primary" class="cute-btn search-btn" @click="handleSearch">
            <SearchOutlined /> 搜索
          </a-button>
          <a-button class="cute-btn reset-btn" @click="handleReset">
            重置
          </a-button>
        </div>
      </div>
    </div>

    <div class="table-wrapper">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        :pagination="pagination"
        class="cute-table"
        row-key="videoId"
        :scroll="{ x: 1200 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'videoCover'">
            <div class="cover-wrapper">
              <a-image :src="record.videoCover" :width="80" :preview="true" class="video-cover" />
            </div>
          </template>
          <template v-if="column.dataIndex === 'videoName'">
            <span class="video-name">{{ record.videoName }}</span>
          </template>
          <template v-if="column.dataIndex === 'recommendType'">
            <a-tag :color="record.recommendType === 1 ? 'pink' : 'default'" class="cute-tag">
              {{ record.recommendType === 1 ? '已推荐' : '未推荐' }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'createTime'">
            <span class="time-text">{{ formatTime(record.createTime) }}</span>
          </template>
          <template v-if="column.dataIndex === 'lastPlayTime'">
            <span class="time-text">{{ record.lastPlayTime ? formatTime(record.lastPlayTime) : '-' }}</span>
          </template>
          <template v-if="column.dataIndex === 'playCount'">
            <span class="count-text">
              <PlayCircleOutlined class="count-icon" />
              {{ record.playCount }}
            </span>
          </template>
          <template v-if="column.dataIndex === 'likeCount'">
            <span class="count-text like-count">
              <LikeOutlined class="count-icon" />
              {{ record.likeCount }}
            </span>
          </template>
          <template v-if="column.dataIndex === 'coinCount'">
            <span class="count-text coin-count">
              <DollarOutlined class="count-icon" />
              {{ record.coinCount }}
            </span>
          </template>
          <template v-if="column.dataIndex === 'collectCount'">
            <span class="count-text collect-count">
              <StarOutlined class="count-icon" />
              {{ record.collectCount }}
            </span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-space class="action-buttons">
              <a-button
                v-if="record.recommendType !== 1"
                size="small"
                type="primary"
                class="cute-btn recommend-btn"
                @click="handleRecommend(record)"
              >
                <StarOutlined /> 推荐
              </a-button>
              <a-button
                v-else
                size="small"
                class="cute-btn cancel-recommend-btn"
                @click="handleCancelRecommend(record)"
              >
                <StarOutlined /> 取消推荐
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { PlayCircleOutlined, LikeOutlined, DollarOutlined, StarOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { getAllApprovedVideo, searchVideoByName, recommendVideo, cancelRecommendVideo } from '@/api/video'

const loading = ref(false)
const tableData = ref([])
const searchVideoName = ref('')

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0
})

const columns = [
  { title: '视频ID', dataIndex: 'videoId', width: 100 },
  { title: '封面', dataIndex: 'videoCover', width: 100 },
  { title: '视频名称', dataIndex: 'videoName', ellipsis: true },
  { title: '分类', dataIndex: 'categoryId', width: 80 },
  { title: '播放量', dataIndex: 'playCount', width: 100 },
  { title: '点赞', dataIndex: 'likeCount', width: 80 },
  { title: '投币', dataIndex: 'coinCount', width: 80 },
  { title: '收藏', dataIndex: 'collectCount', width: 80 },
  { title: '推荐', dataIndex: 'recommendType', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', width: 180 },
  { title: '操作', dataIndex: 'action', width: 140, fixed: 'right' }
]

const formatTime = (t) => {
  if (!t) return '-'
  return new Date(t).toLocaleString('zh-CN')
}

const fetchData = async () => {
  loading.value = true
  try {
    let res
    if (searchVideoName.value && searchVideoName.value.trim()) {
      res = await searchVideoByName({ videoName: searchVideoName.value.trim(), pageNum: pagination.current, pageSize: pagination.pageSize })
    } else {
      res = await getAllApprovedVideo({ pageNum: pagination.current, pageSize: pagination.pageSize })
    }
    tableData.value = res.records || []
    pagination.total = res.total || 0
  } catch (e) {
    // handled
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  fetchData()
}

const handleReset = () => {
  searchVideoName.value = ''
  pagination.current = 1
  fetchData()
}

const handleTableChange = (pag) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

const handleRecommend = async (record) => {
  try {
    await recommendVideo(record.videoId)
    message.success('推荐成功')
    fetchData()
  } catch (e) {
    // handled
  }
}

const handleCancelRecommend = async (record) => {
  try {
    await cancelRecommendVideo(record.videoId)
    message.success('已取消推荐')
    fetchData()
  } catch (e) {
    // handled
  }
}

onMounted(fetchData)
</script>

<style scoped>
.catalog-page {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #374151;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-icon {
  font-size: 26px;
}

/* 搜索区域 */
.search-section {
  margin-bottom: 20px;
}

.search-card {
  background: #fff;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 2px 16px rgba(255, 182, 193, 0.12);
  border: 1px solid rgba(255, 182, 193, 0.15);
}

.search-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  max-width: 300px;
  border-radius: 10px !important;
}

.search-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(255, 92, 141, 0.3) !important;
}

.search-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 92, 141, 0.35) !important;
}

.reset-btn {
  background: #fff !important;
  border: 1px solid #e5e7eb !important;
  color: #6b7280 !important;
}

.reset-btn:hover {
  border-color: #ffb6c1 !important;
  color: #ff5c8d !important;
}

/* 表格样式 */
.table-wrapper {
  background: #fff;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 2px 16px rgba(255, 182, 193, 0.12);
  border: 1px solid rgba(255, 182, 193, 0.15);
}

.cute-table :deep(.ant-table) {
  border-radius: 12px;
  overflow: hidden;
}

.cute-table :deep(.ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #fff5f7 0%, #ffe8ee 100%) !important;
  color: #6b7280;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 182, 193, 0.2);
}

.cute-table :deep(.ant-table-tbody > tr) {
  transition: all 0.3s ease;
}

.cute-table :deep(.ant-table-tbody > tr:hover > td) {
  background: rgba(255, 245, 247, 0.6) !important;
}

.cute-table :deep(.ant-table-tbody > tr > td) {
  border-bottom: 1px solid rgba(255, 182, 193, 0.12);
}

.cover-wrapper {
  display: flex;
  justify-content: center;
}

.video-cover {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.video-name {
  font-weight: 600;
  color: #374151;
}

.cute-tag {
  border-radius: 8px !important;
  padding: 2px 10px !important;
}

.time-text {
  color: #9ca3af;
  font-size: 13px;
}

.count-text {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
  color: #6b7280;
}

.count-icon {
  font-size: 14px;
}

.like-count {
  color: #ff5c8d;
}

.coin-count {
  color: #ff85a2;
}

.collect-count {
  color: #ffb6c1;
}

/* 按钮样式 */
.cute-btn {
  border-radius: 10px !important;
  font-weight: 600 !important;
  height: 34px !important;
  transition: all 0.3s ease !important;
  display: flex;
  align-items: center;
  gap: 4px;
}

.recommend-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(255, 92, 141, 0.3) !important;
}

.recommend-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 92, 141, 0.35) !important;
}

.cancel-recommend-btn {
  background: #fff !important;
  border: 1px solid #e5e7eb !important;
  color: #6b7280 !important;
}

.cancel-recommend-btn:hover {
  border-color: #ffb6c1 !important;
  color: #ff5c8d !important;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-title {
    font-size: 20px;
  }
}
</style>
