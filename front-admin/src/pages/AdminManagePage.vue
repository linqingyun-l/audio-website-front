<template>
  <div class="admin-page">
    <div class="page-header">
      <h2 class="page-title">
        <span class="title-icon">👑</span>
        管理员管理
      </h2>
      <a-button v-if="currentAdmin?.role === 2" type="primary" class="cute-btn add-btn" @click="handleAdd">
        <PlusOutlined /> 新增管理员
      </a-button>
    </div>

    <div class="table-wrapper">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        row-key="adminId"
        class="cute-table"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'avatar'">
            <a-avatar :src="record.avatar" :size="36" class="admin-avatar" />
          </template>
          <template v-if="column.dataIndex === 'adminName'">
            <span class="admin-name">{{ record.adminName }}</span>
          </template>
          <template v-if="column.dataIndex === 'role'">
            <a-tag :color="record.role === 2 ? 'purple' : 'blue'" class="cute-tag">
              {{ record.role === 2 ? '超级管理员' : '普通管理员' }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'error'" class="cute-tag">
              {{ record.status === 1 ? '正常' : '已禁用' }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'lastLoginTime'">
            <span class="time-text">{{ formatTime(record.lastLoginTime) }}</span>
          </template>
          <template v-if="column.dataIndex === 'createTime'">
            <span class="time-text">{{ formatTime(record.createTime) }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-space class="action-buttons">
              <template v-if="currentAdmin?.role === 2">
                <a-button
                  v-if="record.status === 1 && record.adminId !== currentAdmin.adminId && record.role !== 2"
                  danger
                  size="small"
                  class="cute-btn disable-btn"
                  @click="handleDisable(record)"
                >
                  <StopOutlined /> 禁用
                </a-button>
                <a-button
                  v-if="record.status === 0 && record.adminId !== currentAdmin.adminId"
                  size="small"
                  class="cute-btn enable-btn"
                  @click="handleEnable(record)"
                >
                  <CheckCircleOutlined /> 启用
                </a-button>
              </template>
              <span v-if="record.adminId === currentAdmin?.adminId" class="self-tag">当前登录</span>
              <span v-if="record.role === 2 && record.adminId !== currentAdmin?.adminId" class="super-tag">超级管理员</span>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 新增管理员弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      title="新增管理员"
      class="cute-modal"
      @ok="confirmAdd"
      @cancel="modalVisible = false"
    >
      <div class="modal-content">
        <a-form :model="addForm" layout="vertical" class="cute-form">
          <a-form-item label="用户名" required>
            <a-input v-model:value="addForm.adminName" placeholder="请输入用户名" class="cute-input" />
          </a-form-item>
          <a-form-item label="邮箱" required>
            <a-input v-model:value="addForm.email" placeholder="请输入邮箱" class="cute-input" />
          </a-form-item>
          <a-form-item label="密码" required>
            <a-input-password v-model:value="addForm.password" placeholder="请输入密码" class="cute-input" />
          </a-form-item>
          <a-form-item label="真实姓名">
            <a-input v-model:value="addForm.realName" placeholder="请输入真实姓名" class="cute-input" />
          </a-form-item>
          <a-form-item label="手机号">
            <a-input v-model:value="addForm.phone" placeholder="请输入手机号" class="cute-input" />
          </a-form-item>
          <a-form-item label="角色">
            <a-select v-model:value="addForm.role" class="cute-select">
              <a-select-option :value="1">普通管理员</a-select-option>
            </a-select>
          </a-form-item>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons-vue'
import { getAdminList, addAdmin, disableAdmin, enableAdmin, getAdminInfo } from '@/api/admin'

const loading = ref(false)
const tableData = ref([])
const currentAdmin = ref(null)
const modalVisible = ref(false)

const addForm = reactive({
  adminName: '',
  email: '',
  password: '',
  realName: '',
  phone: '',
  role: 1
})

const columns = [
  { title: 'ID', dataIndex: 'adminId', width: 60 },
  { title: '头像', dataIndex: 'avatar', width: 60 },
  { title: '用户名', dataIndex: 'adminName', width: 120 },
  { title: '邮箱', dataIndex: 'email', ellipsis: true },
  { title: '真实姓名', dataIndex: 'realName', width: 100 },
  { title: '手机号', dataIndex: 'phone', width: 120 },
  { title: '角色', dataIndex: 'role', width: 110 },
  { title: '状态', dataIndex: 'status', width: 90 },
  { title: '最后登录', dataIndex: 'lastLoginTime', width: 180 },
  { title: '创建时间', dataIndex: 'createTime', width: 180 },
  { title: '操作', dataIndex: 'action', width: 140 }
]

const formatTime = (t) => {
  if (!t) return '-'
  const date = typeof t === 'number' ? new Date(t) : new Date(t)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN')
}

const fetchCurrentAdmin = async () => {
  try {
    currentAdmin.value = await getAdminInfo()
  } catch (e) {
    // handled
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    tableData.value = await getAdminList()
  } catch (e) {
    // handled
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  addForm.adminName = ''
  addForm.email = ''
  addForm.password = ''
  addForm.realName = ''
  addForm.phone = ''
  addForm.role = 1
  modalVisible.value = true
}

const confirmAdd = async () => {
  if (!addForm.adminName.trim()) {
    message.warning('请输入用户名')
    return
  }
  if (!addForm.email.trim()) {
    message.warning('请输入邮箱')
    return
  }
  if (!addForm.password.trim()) {
    message.warning('请输入密码')
    return
  }
  try {
    await addAdmin({
      adminName: addForm.adminName,
      email: addForm.email,
      password: addForm.password,
      realName: addForm.realName,
      phone: addForm.phone,
      role: addForm.role
    })
    message.success('新增管理员成功')
    modalVisible.value = false
    fetchData()
  } catch (e) {
    // handled
  }
}

const handleDisable = (record) => {
  Modal.confirm({
      title: '确认禁用',
      content: `确定要禁用管理员「${record.adminName}」吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await disableAdmin(record.adminId)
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
      content: `确定要启用管理员「${record.adminName}」吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await enableAdmin(record.adminId)
          message.success('启用成功')
          fetchData()
        } catch (e) {
          // handled
        }
      }
    })
}

onMounted(async () => {
  await fetchCurrentAdmin()
  fetchData()
})
</script>

<style scoped>
.admin-page {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.admin-avatar {
  border: 2px solid #c4b5fd;
  box-shadow: 0 2px 8px rgba(168, 85, 247, 0.25);
}

.admin-name {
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

.self-tag {
  font-size: 12px;
  color: #a855f7;
  font-weight: 500;
  background: rgba(168, 85, 247, 0.08);
  padding: 2px 10px;
  border-radius: 8px;
}

.super-tag {
  font-size: 12px;
  color: #9ca3af;
  font-style: italic;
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

.add-btn {
  background: linear-gradient(135deg, #c084fc 0%, #a855f7 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(168, 85, 247, 0.3) !important;
}

.add-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(168, 85, 247, 0.35) !important;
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

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* 弹窗样式 */
.cute-modal :deep(.ant-modal) {
  border-radius: 18px !important;
  overflow: hidden;
}

.cute-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%) !important;
  border-bottom: 1px solid rgba(168, 85, 247, 0.15) !important;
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
  border-top: 1px solid rgba(168, 85, 247, 0.15) !important;
  padding: 16px 24px !important;
}

.cute-form :deep(.ant-form-item-label > label) {
  color: #6b7280;
  font-weight: 600;
}

.cute-input {
  border-radius: 10px !important;
  border: 1px solid #e5e7eb !important;
  transition: all 0.3s ease !important;
}

.cute-input:hover {
  border-color: #c4b5fd !important;
}

.cute-input:focus,
.cute-input-focused {
  border-color: #a855f7 !important;
  box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1) !important;
}

.cute-select :deep(.ant-select-selector) {
  border-radius: 10px !important;
  border: 1px solid #e5e7eb !important;
}

.cute-select:hover :deep(.ant-select-selector) {
  border-color: #c4b5fd !important;
}

.cute-select :deep(.ant-select-focused .ant-select-selector) {
  border-color: #a855f7 !important;
  box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1) !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-title {
    font-size: 20px;
  }

  .page-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>
