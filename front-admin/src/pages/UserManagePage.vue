<template>
  <div class="user-page">
    <div class="page-header">
      <h2 class="page-title">
        <span class="title-icon">👥</span>
        用户管理
      </h2>
    </div>

    <div class="table-wrapper">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        row-key="userId"
        class="cute-table"
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'avatar'">
            <a-avatar :src="record.avatar" :size="36" class="user-avatar" />
          </template>
          <template v-if="column.dataIndex === 'nickName'">
            <span class="user-name">{{ record.nickName }}</span>
          </template>
          <template v-if="column.dataIndex === 'sex'">
            <a-tag :color="record.sex === 1 ? 'blue' : record.sex === 0 ? 'pink' : 'default'" class="cute-tag">
              {{ record.sex === 1 ? '男' : record.sex === 0 ? '女' : '未知' }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'error'" class="cute-tag">
              {{ record.status === 1 ? '正常' : '已禁用' }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'joinTime'">
            <span class="time-text">{{ formatTime(record.joinTime) }}</span>
          </template>
          <template v-if="column.dataIndex === 'lastLoginTime'">
            <span class="time-text">{{ record.lastLoginTime ? formatTime(record.lastLoginTime) : '未登录' }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-space class="action-buttons">
              <a-button
                v-if="record.status === 1"
                danger
                size="small"
                class="cute-btn disable-btn"
                @click="handleDisable(record)"
              >
                <StopOutlined /> 禁用
              </a-button>
              <a-button
                v-else
                size="small"
                class="cute-btn enable-btn"
                @click="handleEnable(record)"
              >
                <CheckCircleOutlined /> 启用
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { StopOutlined, CheckCircleOutlined } from '@ant-design/icons-vue'
import { getUserList, disableUser, enableUser } from '@/api/admin'

const loading = ref(false)
const tableData = ref([])

const columns = [
  { title: '用户ID', dataIndex: 'userId', width: 80 },
  { title: '头像', dataIndex: 'avatar', width: 60 },
  { title: '昵称', dataIndex: 'nickName', width: 120 },
  { title: '邮箱', dataIndex: 'email', ellipsis: true },
  { title: '性别', dataIndex: 'sex', width: 80 },
  { title: '状态', dataIndex: 'status', width: 100 },
  { title: '注册时间', dataIndex: 'joinTime', width: 180 },
  { title: '最后登录', dataIndex: 'lastLoginTime', width: 180 },
  { title: '操作', dataIndex: 'action', width: 160, fixed: 'right' }
]

const formatTime = (t) => {
  if (!t) return '-'
  return new Date(t).toLocaleString('zh-CN')
}

const fetchData = async () => {
  loading.value = true
  try {
    tableData.value = await getUserList()
  } catch (e) {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}

const handleDisable = (record) => {
  Modal.confirm({
    title: '确认禁用',
    content: `确定要禁用用户「${record.nickName}」吗？禁用后该用户将无法登录。`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        await disableUser(record.userId)
        message.success('禁用成功')
        fetchData()
      } catch (e) {
        // handled
      }
    }
  })
}

const handleEnable = (record) => {
  Modal.confirm({
    title: '确认启用',
    content: `确定要启用用户「${record.nickName}」吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        await enableUser(record.userId)
        message.success('启用成功')
        fetchData()
      } catch (e) {
        // handled
      }
    }
  })
}

onMounted(fetchData)
</script>

<style scoped>
.user-page {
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

.user-avatar {
  border: 2px solid #ffb6c1;
  box-shadow: 0 2px 8px rgba(255, 182, 193, 0.3);
}

.user-name {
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

.action-buttons {
  display: flex;
  gap: 8px;
}

.cute-btn {
  border-radius: 10px !important;
  font-weight: 600 !important;
  height: 34px !important;
  transition: all 0.3s ease !important;
  display: flex;
  align-items: center;
  gap: 4px;
}

.disable-btn {
  background: linear-gradient(135deg, #ff8a80 0%, #ff5252 100%) !important;
  border: none !important;
  box-shadow: 0 2px 8px rgba(255, 82, 82, 0.3) !important;
}

.disable-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 82, 82, 0.35) !important;
}

.enable-btn {
  background: linear-gradient(135deg, #81c784 0%, #4caf50 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3) !important;
}

.enable-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.35) !important;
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
