<template>
  <div class="audit-page">
    <div class="page-header">
      <h2 class="page-title">
        <span class="title-icon">✅</span>
        视频审核
      </h2>
    </div>

    <div class="table-wrapper">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        :pagination="pagination"
        class="cute-table"
        row-key="videoId"
        :scroll="{ x: 1400 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'videoCover'">
            <div class="cover-wrapper">
              <a-image
                v-if="record.videoCover"
                :src="record.videoCover"
                :width="80"
                :preview="true"
                class="video-cover"
              />
              <span v-else class="no-cover">无封面</span>
            </div>
          </template>
          <template v-if="column.dataIndex === 'videoName'">
            <span class="video-name">{{ record.videoName }}</span>
          </template>
          <template v-if="column.dataIndex === 'status'">
            <a-tag :color="getStatusColor(record.status)" class="cute-tag">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'postType'">
            <span class="post-type">{{ record.postType === 0 ? '自制' : '转载' }}</span>
          </template>
          <template v-if="column.dataIndex === 'createTime'">
            <span class="time-text">{{ formatTime(record.createTime) }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-space class="action-buttons">
              <a-button type="primary" size="small" class="cute-btn detail-btn" @click="handleDetail(record)">
                <EyeOutlined /> 详情
              </a-button>
              <a-button size="small" class="cute-btn episode-btn" @click="handleViewEpisodes(record)">
                <PlayCircleOutlined /> 分集
              </a-button>
              <a-button size="small" class="cute-btn approve-btn" @click="handleApprove(record)">
                <CheckOutlined /> 通过
              </a-button>
              <a-button danger size="small" class="cute-btn reject-btn" @click="handleReject(record)">
                <CloseOutlined /> 驳回
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 详情抽屉 -->
    <a-drawer
      v-model:open="drawerVisible"
      title="投稿详情"
      :width="500"
      class="cute-drawer"
    >
      <template v-if="currentRecord">
        <div class="drawer-content">
          <div class="detail-card">
            <div class="detail-header">
              <div class="detail-icon">📋</div>
              <h3 class="detail-title">视频信息</h3>
            </div>
            <a-descriptions :column="1" bordered size="small" class="cute-descriptions">
              <a-descriptions-item label="视频ID">{{ currentRecord.videoId }}</a-descriptions-item>
              <a-descriptions-item label="视频名称">{{ currentRecord.videoName }}</a-descriptions-item>
              <a-descriptions-item label="用户ID">{{ currentRecord.userId }}</a-descriptions-item>
              <a-descriptions-item label="分类ID">{{ currentRecord.categoryId }}</a-descriptions-item>
              <a-descriptions-item label="投稿类型">{{ currentRecord.postType === 0 ? '自制' : '转载' }}</a-descriptions-item>
              <a-descriptions-item label="状态">
                <a-tag :color="getStatusColor(currentRecord.status)" class="cute-tag">
                  {{ getStatusText(currentRecord.status) }}
                </a-tag>
              </a-descriptions-item>
              <a-descriptions-item label="标签">{{ currentRecord.tags || '无' }}</a-descriptions-item>
              <a-descriptions-item label="简介">{{ currentRecord.introduction || '无' }}</a-descriptions-item>
              <a-descriptions-item label="封面">
                <a-image :src="currentRecord.videoCover" :width="200" v-if="currentRecord.videoCover" class="detail-cover" />
                <span v-else>无</span>
              </a-descriptions-item>
              <a-descriptions-item label="创建时间">{{ formatTime(currentRecord.createTime) }}</a-descriptions-item>
              <a-descriptions-item label="持续时间">{{ currentRecord.duration ? currentRecord.duration + '秒' : '未知' }}</a-descriptions-item>
              <a-descriptions-item v-if="currentRecord.reason" label="驳回原因">{{ currentRecord.reason }}</a-descriptions-item>
            </a-descriptions>
          </div>
        </div>
      </template>
    </a-drawer>

    <!-- 分集弹窗 -->
    <a-modal
      v-model:open="episodeModalVisible"
      title="视频合集"
      :width="720"
      class="cute-modal episode-modal"
      :footer="null"
      @cancel="handleEpisodeModalClose"
    >
      <div v-if="episodeLoading" class="episode-loading">
        <a-spin tip="加载中..." />
      </div>
      <div v-else-if="episodeList.length === 0" class="episode-empty">
        <a-empty description="暂无分集文件" />
      </div>
      <div v-else class="episode-list">
        <div class="episode-header-info">
          <span class="episode-count">共 {{ episodeList.length }} 个分集</span>
        </div>
        <div v-for="(file, index) in episodeList" :key="file.fileId" class="episode-item">
          <div class="episode-label">
            <span class="episode-index">P{{ file.fileIndex != null ? file.fileIndex + 1 : index + 1 }}</span>
            <span class="episode-name">{{ file.fileName }}</span>
            <a-tag v-if="file.transferResult === 1" color="success" size="small" class="cute-tag">转码成功</a-tag>
            <a-tag v-else-if="file.transferResult === 2" color="error" size="small" class="cute-tag">转码失败</a-tag>
            <a-tag v-else color="processing" size="small" class="cute-tag">转码中</a-tag>
          </div>
          <div class="episode-player-wrapper">
            <video
              v-if="file.filePath && file.transferResult === 1"
              :id="'audit-video-' + file.fileId"
              controls
              class="episode-player"
              preload="metadata"
            />
            <div v-else class="episode-no-video">
              <a-empty description="视频暂不可播放" :image-style="{ height: '40px' }" />
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 驳回弹窗 -->
    <a-modal
      v-model:open="rejectModalVisible"
      title="驳回原因"
      class="cute-modal"
      @ok="confirmReject"
      @cancel="rejectModalVisible = false"
    >
      <div class="modal-content">
        <div class="reject-icon">❌</div>
        <a-textarea v-model:value="rejectReason" placeholder="请输入驳回原因" :rows="4" class="cute-textarea" />
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { EyeOutlined, CheckOutlined, CloseOutlined, PlayCircleOutlined } from '@ant-design/icons-vue'
import { getPendingSubmissions, auditVideo, getVideoFiles } from '@/api/submission'
import mpegts from 'mpegts.js'

const loading = ref(false)
const tableData = ref([])
const drawerVisible = ref(false)
const rejectModalVisible = ref(false)
const episodeModalVisible = ref(false)
const episodeLoading = ref(false)
const episodeList = ref([])
const players = ref({})
const currentRecord = ref(null)
const rejectReason = ref('')

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0
})

const columns = [
  { title: '视频ID', dataIndex: 'videoId', width: 100 },
  { title: '封面', dataIndex: 'videoCover', width: 100 },
  { title: '视频名称', dataIndex: 'videoName', ellipsis: true },
  { title: '用户ID', dataIndex: 'userId', width: 100 },
  { title: '分类', dataIndex: 'categoryId', width: 80 },
  { title: '类型', dataIndex: 'postType', width: 80 },
  { title: '状态', dataIndex: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', width: 180 },
  { title: '操作', dataIndex: 'action', width: 300, fixed: 'right' }
]

// 状态码对应的颜色和文本
// 后端状态码：0=转码中, 1=转码失败, 2=待审核, 3=审核成功, 4=审核失败
const getStatusColor = (status) => {
  const map = {
    0: 'processing',  // 转码中
    1: 'error',       // 转码失败
    2: 'warning',     // 待审核
    3: 'success',     // 审核成功
    4: 'error'        // 审核失败
  }
  return map[status] || 'default'
}

const getStatusText = (status) => {
  const map = {
    0: '转码中',
    1: '转码失败',
    2: '待审核',
    3: '审核成功',
    4: '审核失败'
  }
  return map[status] || '未知'
}

const formatTime = (t) => {
  if (!t) return '-'
  return new Date(t).toLocaleString('zh-CN')
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getPendingSubmissions({ pageNum: pagination.current, pageSize: pagination.pageSize })
    tableData.value = res.records || []
    pagination.total = res.total || 0
  } catch (e) {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}

const handleTableChange = (pag) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

const handleDetail = (record) => {
  currentRecord.value = record
  drawerVisible.value = true
}

const handleViewEpisodes = async (record) => {
  currentRecord.value = record
  episodeModalVisible.value = true
  episodeLoading.value = true
  episodeList.value = []
  destroyAllPlayers()
  try {
    const res = await getVideoFiles(record.videoId)
    episodeList.value = res || []
    await nextTick()
    // 等待弹窗动画完成后再初始化播放器
    setTimeout(() => {
      initPlayers()
    }, 300)
  } catch (e) {
    message.error('获取分集信息失败')
  } finally {
    episodeLoading.value = false
  }
}

const initPlayers = () => {
  if (!mpegts.isSupported()) {
    message.warning('当前浏览器不支持TS视频播放')
    return
  }
  episodeList.value.forEach(file => {
    const videoEl = document.getElementById('audit-video-' + file.fileId)
    if (file.filePath && file.transferResult === 1 && videoEl) {
      const tsUrl = '/api/videoDetail/playAuditVideo?filePath=' + encodeURIComponent(file.filePath)
      const player = mpegts.createPlayer({
        type: 'mpegts',
        url: tsUrl,
        cors: true,
        hasAudio: true,
        hasVideo: true
      })
      player.attachMediaElement(videoEl)
      player.load()
      players.value[file.fileId] = player
    }
  })
}

const destroyAllPlayers = () => {
  Object.values(players.value).forEach(p => {
    try { p.destroy() } catch (e) { /* ignore */ }
  })
  players.value = {}
}

const handleEpisodeModalClose = () => {
  destroyAllPlayers()
  episodeList.value = []
}

const handleApprove = (record) => {
  Modal.confirm({
    title: '确认审核通过',
    content: `确定要通过视频「${record.videoName}」的审核吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        // 调用后端审核接口，status=3 表示审核成功
        await auditVideo({
          videoId: String(record.videoId),
          status: 3,  // 审核成功
          reason: ''
        })
        message.success('审核通过')
        fetchData()
      } catch (e) {
        // handled
      }
    }
  })
}

const handleReject = (record) => {
  currentRecord.value = record
  rejectReason.value = ''
  rejectModalVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    message.warning('请输入驳回原因')
    return
  }
  try {
    // 调用后端审核接口，status=4 表示审核失败
    await auditVideo({
      videoId: String(currentRecord.value.videoId),
      status: 4,  // 审核失败
      reason: rejectReason.value
    })
    message.success('已驳回')
    rejectModalVisible.value = false
    fetchData()
  } catch (e) {
    // handled
  }
}

onMounted(fetchData)

onUnmounted(() => {
  destroyAllPlayers()
})
</script>

<style scoped>
.audit-page {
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

.no-cover {
  color: #9ca3af;
  font-size: 12px;
}

.video-name {
  font-weight: 600;
  color: #374151;
}

.cute-tag {
  border-radius: 8px !important;
  padding: 2px 10px !important;
}

.post-type {
  color: #6b7280;
}

.time-text {
  color: #9ca3af;
  font-size: 13px;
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

.detail-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff6b9d 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(255, 107, 157, 0.3) !important;
}

.detail-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.35) !important;
}

.episode-btn {
  background: linear-gradient(135deg, #93c5fd 0%, #60a5fa 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(96, 165, 250, 0.3) !important;
}

.episode-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(96, 165, 250, 0.35) !important;
}

.approve-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(255, 92, 141, 0.3) !important;
}

.approve-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 92, 141, 0.35) !important;
}

.reject-btn {
  background: linear-gradient(135deg, #ff8a80 0%, #ff5252 100%) !important;
  border: none !important;
  box-shadow: 0 2px 8px rgba(255, 82, 82, 0.3) !important;
}

.reject-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 82, 82, 0.35) !important;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 抽屉样式 */
.cute-drawer :deep(.ant-drawer-header) {
  background: linear-gradient(135deg, #fff5f7 0%, #ffe8ee 100%) !important;
  border-bottom: 1px solid rgba(255, 182, 193, 0.2) !important;
  padding: 20px 24px !important;
}

.cute-drawer :deep(.ant-drawer-title) {
  color: #374151 !important;
  font-weight: 700 !important;
}

.drawer-content {
  padding: 8px 0;
}

.detail-card {
  background: rgba(255, 245, 247, 0.5);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255, 182, 193, 0.15);
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.detail-icon {
  font-size: 24px;
}

.detail-title {
  font-size: 16px;
  font-weight: 700;
  color: #374151;
  margin: 0;
}

.cute-descriptions :deep(.ant-descriptions-item-label) {
  background: rgba(255, 245, 247, 0.8) !important;
  font-weight: 600;
  color: #6b7280;
}

.cute-descriptions :deep(.ant-descriptions-item-content) {
  background: #fff;
}

.detail-cover {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 分集弹窗样式 */
.episode-modal :deep(.ant-modal) {
  border-radius: 18px !important;
  overflow: hidden;
}

.episode-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
  border-bottom: 1px solid rgba(96, 165, 250, 0.2) !important;
  padding: 20px 24px !important;
}

.episode-modal :deep(.ant-modal-title) {
  color: #374151 !important;
  font-weight: 700 !important;
}

.episode-modal :deep(.ant-modal-body) {
  padding: 20px 24px !important;
  max-height: 520px;
  overflow-y: auto;
}

.episode-loading {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.episode-empty {
  padding: 40px 0;
}

.episode-header-info {
  margin-bottom: 16px;
}

.episode-count {
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.episode-item {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 14px;
  padding: 14px 16px;
  margin-bottom: 12px;
  border: 1px solid rgba(219, 234, 254, 0.6);
  transition: all 0.3s ease;
}

.episode-item:hover {
  border-color: rgba(96, 165, 250, 0.3);
  box-shadow: 0 2px 12px rgba(96, 165, 250, 0.12);
}

.episode-label {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.episode-index {
  background: linear-gradient(135deg, #93c5fd 0%, #60a5fa 100%);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 8px;
  min-width: 28px;
  text-align: center;
}

.episode-name {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.episode-player-wrapper {
  border-radius: 12px;
  overflow: hidden;
  background: #000;
}

.episode-player {
  width: 100%;
  max-height: 360px;
  display: block;
}

.episode-no-video {
  padding: 30px 0;
  background: rgba(249, 250, 251, 0.8);
  border-radius: 12px;
}

/* 弹窗样式 */
.cute-modal :deep(.ant-modal) {
  border-radius: 18px !important;
  overflow: hidden;
}

.cute-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #fff5f7 0%, #ffe8ee 100%) !important;
  border-bottom: 1px solid rgba(255, 182, 193, 0.2) !important;
  padding: 20px 24px !important;
}

.cute-modal :deep(.ant-modal-title) {
  color: #374151 !important;
  font-weight: 700 !important;
}

.cute-modal :deep(.ant-modal-body) {
  padding: 24px !important;
}

.cute-modal :deep(.ant-modal-footer) {
  border-top: 1px solid rgba(255, 182, 193, 0.2) !important;
  padding: 16px 24px !important;
}

.modal-content {
  text-align: center;
}

.reject-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.cute-textarea {
  border-radius: 12px !important;
  border: 1px solid #e5e7eb !important;
  transition: all 0.3s ease !important;
}

.cute-textarea:hover {
  border-color: #ffb6c1 !important;
}

.cute-textarea:focus,
.cute-textarea-focused {
  border-color: #ff5c8d !important;
  box-shadow: 0 0 0 3px rgba(255, 92, 141, 0.1) !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-title {
    font-size: 20px;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>
