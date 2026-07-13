<template>
  <div class="comment-page">
    <div class="page-header">
      <h2 class="page-title">
        <span class="title-icon">💬</span>
        评论管理
      </h2>
    </div>

    <div class="search-section">
      <div class="search-card">
        <div class="search-row">
          <a-input-number v-model:value="searchVideoId" placeholder="输入视频ID（可选）" :min="1" class="cute-input-number search-input" />
          <a-button type="primary" class="cute-btn search-btn" @click="handleSearch">
            <SearchOutlined /> 搜索
          </a-button>
          <a-button class="cute-btn reset-btn" @click="handleReset">
            <ReloadOutlined /> 重置
          </a-button>
        </div>
      </div>
    </div>

    <div class="table-wrapper">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        row-key="commentId"
        class="cute-table"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'avatar'">
            <a-avatar :src="record.avatar" :size="36" class="user-avatar" />
          </template>
          <template v-if="column.dataIndex === 'nickName'">
            <span class="user-name">{{ record.nickName }}</span>
          </template>
          <template v-if="column.dataIndex === 'content'">
            <div class="comment-content">
              <span v-if="record.replyUserId" class="reply-hint">
                回复 <span class="reply-user">@{{ record.replyUserNickName || '用户' }}</span>：
              </span>
              {{ record.content }}
              <div v-if="record.imgPath" class="comment-image">
                <a-image :src="record.imgPath" :width="80" :preview="true" class="comment-img" />
              </div>
            </div>
          </template>
          <template v-if="column.dataIndex === 'topType'">
            <a-tag :color="record.topType === 1 ? 'pink' : 'default'" class="cute-tag">
              {{ record.topType === 1 ? '已置顶' : '未置顶' }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'likeCount'">
            <span class="count-text">
              <LikeOutlined class="like-icon" /> {{ record.likeCount || 0 }}
            </span>
          </template>
          <template v-if="column.dataIndex === 'hateCount'">
            <span class="count-text">
              <DislikeOutlined class="hate-icon" /> {{ record.hateCount || 0 }}
            </span>
          </template>
          <template v-if="column.dataIndex === 'postTime'">
            <span class="time-text">{{ formatTime(record.postTime) }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-space class="action-buttons">
              <a-button v-if="record.topType !== 1" size="small" type="primary" class="cute-btn top-btn" @click="handleTop(record)">
                <PushpinOutlined /> 置顶
              </a-button>
              <a-button v-else size="small" class="cute-btn cancel-top-btn" @click="handleCancelTop(record)">
                <PushpinOutlined /> 取消置顶
              </a-button>
              <a-popconfirm title="确定删除该评论吗？" ok-text="确定" cancel-text="取消" @confirm="handleDelete(record)">
                <a-button danger size="small" class="cute-btn delete-btn">
                  <DeleteOutlined /> 删除
                </a-button>
              </a-popconfirm>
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
import { SearchOutlined, ReloadOutlined, PushpinOutlined, DeleteOutlined, LikeOutlined, DislikeOutlined } from '@ant-design/icons-vue'
import { getAdminCommentList, adminDeleteComment, adminTopComment, adminCancelTopComment } from '@/api/comment'

const loading = ref(false)
const tableData = ref([])
const searchVideoId = ref(null)

const pagination = reactive({
  current: 1,
  pageSize: 15,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  pageSizeOptions: ['10', '15', '20', '50']
})

const columns = [
  { title: '评论ID', dataIndex: 'commentId', width: 80 },
  { title: '用户', dataIndex: 'avatar', width: 70 },
  { title: '昵称', dataIndex: 'nickName', width: 120 },
  { title: '内容', dataIndex: 'content', ellipsis: true },
  { title: '视频ID', dataIndex: 'videoId', width: 80 },
  { title: '置顶', dataIndex: 'topType', width: 100 },
  { title: '点赞', dataIndex: 'likeCount', width: 80 },
  { title: '踩', dataIndex: 'hateCount', width: 80 },
  { title: '时间', dataIndex: 'postTime', width: 180 },
  { title: '操作', dataIndex: 'action', width: 220, fixed: 'right' }
]

const formatTime = (t) => {
  if (!t) return '-'
  const date = typeof t === 'number' ? new Date(t) : new Date(t)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN')
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.current,
      pageSize: pagination.pageSize
    }
    if (searchVideoId.value) {
      params.videoId = searchVideoId.value
    }
    const res = await getAdminCommentList(params)
    console.log('管理员评论接口返回:', res)
    // 后端返回 { records: [], total: number, pageNum, pageSize }
    if (res && res.records) {
      tableData.value = res.records
      pagination.total = res.total || 0
    } else {
      tableData.value = []
      pagination.total = 0
    }
    if (tableData.value.length === 0) {
      message.info('暂无评论数据')
    }
  } catch (e) {
    console.error('获取评论列表失败:', e)
    message.error('获取评论列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  fetchData()
}

const handleReset = () => {
  searchVideoId.value = null
  pagination.current = 1
  fetchData()
}

const handleTableChange = (pag) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

const handleDelete = async (record) => {
  try {
    await adminDeleteComment(record.commentId)
    message.success('删除成功')
    fetchData()
  } catch (e) {
    // handled
  }
}

const handleTop = async (record) => {
  try {
    await adminTopComment(record.commentId)
    message.success('置顶成功')
    fetchData()
  } catch (e) {
    // handled
  }
}

const handleCancelTop = async (record) => {
  try {
    await adminCancelTopComment(record.commentId)
    message.success('已取消置顶')
    fetchData()
  } catch (e) {
    // handled
  }
}

onMounted(fetchData)
</script>

<style scoped>
.comment-page {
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
  margin-bottom: 24px;
}

.search-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(255, 182, 193, 0.1);
  border: 1px solid rgba(255, 182, 193, 0.12);
}

.search-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.search-input {
  width: 200px !important;
}

/* 按钮样式 */
.cute-btn {
  border-radius: 10px !important;
  font-weight: 600 !important;
  height: 38px !important;
  transition: all 0.3s ease !important;
  display: flex;
  align-items: center;
  gap: 6px;
}

.search-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff6b9d 100%) !important;
  border: none !important;
  box-shadow: 0 2px 8px rgba(255, 107, 157, 0.3) !important;
}

.search-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.35) !important;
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

.top-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(255, 92, 141, 0.3) !important;
}

.top-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 92, 141, 0.35) !important;
}

.cancel-top-btn {
  background: #fff !important;
  border: 1px solid #e5e7eb !important;
  color: #6b7280 !important;
}

.cancel-top-btn:hover {
  border-color: #ffb6c1 !important;
  color: #ff5c8d !important;
}

.delete-btn {
  background: linear-gradient(135deg, #ff8a80 0%, #ff5252 100%) !important;
  border: none !important;
  box-shadow: 0 2px 8px rgba(255, 82, 82, 0.3) !important;
}

.delete-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 82, 82, 0.35) !important;
}

/* 输入框样式 */
.cute-input-number :deep(.ant-input-number) {
  border-radius: 10px !important;
  border: 1px solid #e5e7eb !important;
}

.cute-input-number :deep(.ant-input-number:hover) {
  border-color: #ffb6c1 !important;
}

.cute-input-number :deep(.ant-input-number-focused) {
  border-color: #ff5c8d !important;
  box-shadow: 0 0 0 3px rgba(255, 92, 141, 0.1) !important;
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

.user-avatar {
  border: 2px solid #ffb6c1;
  box-shadow: 0 2px 8px rgba(255, 182, 193, 0.3);
}

.user-name {
  font-weight: 600;
  color: #374151;
}

.comment-content {
  color: #6b7280;
  line-height: 1.5;
}

.reply-hint {
  color: #9ca3af;
  font-size: 12px;
}

.reply-user {
  color: #ff5c8d;
  font-weight: 500;
}

.comment-image {
  margin-top: 8px;
}

.comment-img {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.count-text {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #6b7280;
}

.like-icon {
  font-size: 14px;
  color: #ff6b9d;
}

.hate-icon {
  font-size: 14px;
  color: #9ca3af;
}

.cute-tag {
  border-radius: 8px !important;
  padding: 2px 10px !important;
}

.time-text {
  color: #9ca3af;
  font-size: 13px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-title {
    font-size: 20px;
  }

  .search-row {
    flex-direction: column;
  }

  .search-input {
    width: 100% !important;
  }

  .search-btn,
  .reset-btn {
    width: 100%;
    justify-content: center;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>
