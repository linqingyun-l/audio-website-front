<template>
  <div class="category-page">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">
          <span class="title-icon">🏷️</span>
          分类管理
        </h2>
      </div>
      <a-button type="primary" class="cute-btn add-btn" @click="handleAdd">
        <PlusOutlined /> 添加分类
      </a-button>
    </div>

    <div class="table-wrapper">
      <a-table :columns="columns" :data-source="tableData" :loading="loading" row-key="categoryId" class="cute-table">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'categoryName'">
            <span class="category-name">{{ record.categoryName }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-space class="action-buttons">
              <a-button size="small" class="cute-btn edit-btn" @click="handleEdit(record)">
                <EditOutlined /> 编辑
              </a-button>
              <a-popconfirm title="确定删除该分类吗？" ok-text="确定" cancel-text="取消" @confirm="handleDelete(record)">
                <a-button danger size="small" class="cute-btn delete-btn">
                  <DeleteOutlined /> 删除
                </a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 添加/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="editingRecord ? '编辑分类' : '添加分类'"
      class="cute-modal"
      @ok="handleSubmit"
      @cancel="modalVisible = false"
    >
      <div class="modal-content">
        <a-form :model="formState" layout="vertical" class="cute-form">
          <a-form-item label="分类名称" required>
            <a-input v-model:value="formState.categoryName" placeholder="2-6个字符" :maxlength="6" class="cute-input" />
          </a-form-item>
          <a-form-item label="分类编号">
            <a-input v-model:value="formState.categoryCode" placeholder="留空自动生成" :disabled="!!editingRecord" class="cute-input" />
          </a-form-item>
          <a-form-item label="排序号">
            <a-input-number v-model:value="formState.sort" :min="1" placeholder="留空自动排序" class="cute-input-number" />
          </a-form-item>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { getAllCategory, addCategory, deleteCategory, updateCategory } from '@/api/category'

const loading = ref(false)
const tableData = ref([])
const modalVisible = ref(false)
const editingRecord = ref(null)

const formState = reactive({
  categoryName: '',
  categoryCode: '',
  sort: null
})

const columns = [
  { title: '分类ID', dataIndex: 'categoryId', width: 100 },
  { title: '分类编号', dataIndex: 'categoryCode', width: 120 },
  { title: '分类名称', dataIndex: 'categoryName' },
  { title: '排序号', dataIndex: 'sort', width: 100 },
  { title: '操作', dataIndex: 'action', width: 180 }
]

const fetchData = async () => {
  loading.value = true
  try {
    tableData.value = await getAllCategory()
  } catch (e) {
    // handled
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  editingRecord.value = null
  formState.categoryName = ''
  formState.categoryCode = ''
  formState.sort = null
  modalVisible.value = true
}

const handleEdit = (record) => {
  editingRecord.value = record
  formState.categoryName = record.categoryName
  formState.categoryCode = record.categoryCode
  formState.sort = record.sort
  modalVisible.value = true
}

const handleDelete = async (record) => {
  try {
    await deleteCategory(record.categoryId)
    message.success('删除成功')
    fetchData()
  } catch (e) {
    // handled
  }
}

const handleSubmit = async () => {
  if (!formState.categoryName || formState.categoryName.length < 2 || formState.categoryName.length > 6) {
    message.warning('分类名称需要2-6个字符')
    return
  }
  try {
    if (editingRecord.value) {
      await updateCategory({
        categoryId: editingRecord.value.categoryId,
        categoryName: formState.categoryName,
        categoryCode: formState.categoryCode,
        sort: formState.sort
      })
      message.success('更新成功')
    } else {
      await addCategory({
        categoryName: formState.categoryName,
        categoryCode: formState.categoryCode || undefined,
        sort: formState.sort || undefined
      })
      message.success('添加成功')
    }
    modalVisible.value = false
    fetchData()
  } catch (e) {
    // handled
  }
}

onMounted(fetchData)
</script>

<style scoped>
.category-page {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: center;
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

/* 按钮样式 */
.cute-btn {
  border-radius: 12px !important;
  font-weight: 600 !important;
  height: 38px !important;
  transition: all 0.3s ease !important;
  display: flex;
  align-items: center;
  gap: 6px;
}

.add-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff5c8d 100%) !important;
  border: none !important;
  box-shadow: 0 2px 10px rgba(255, 92, 141, 0.3) !important;
}

.add-btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 14px rgba(255, 92, 141, 0.4) !important;
}

.edit-btn {
  background: linear-gradient(135deg, #ff85a2 0%, #ff6b9d 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(255, 107, 157, 0.3) !important;
}

.edit-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.35) !important;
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

.category-name {
  font-weight: 600;
  color: #374151;
}

.action-buttons {
  display: flex;
  gap: 8px;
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
  padding: 8px 0;
}

.cute-form :deep(.ant-form-item-label > label) {
  color: #6b7280;
  font-weight: 600;
}

.cute-input {
  border-radius: 12px !important;
  border: 1px solid #e5e7eb !important;
  transition: all 0.3s ease !important;
}

.cute-input:hover {
  border-color: #ffb6c1 !important;
}

.cute-input:focus,
.cute-input-focused {
  border-color: #ff5c8d !important;
  box-shadow: 0 0 0 3px rgba(255, 92, 141, 0.1) !important;
}

.cute-input-number {
  width: 100% !important;
  border-radius: 12px !important;
}

.cute-input-number :deep(.ant-input-number) {
  border-radius: 12px !important;
  border: 1px solid #e5e7eb !important;
}

.cute-input-number :deep(.ant-input-number:hover) {
  border-color: #ffb6c1 !important;
}

.cute-input-number :deep(.ant-input-number-focused) {
  border-color: #ff5c8d !important;
  box-shadow: 0 0 0 3px rgba(255, 92, 141, 0.1) !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .page-title {
    font-size: 20px;
  }

  .add-btn {
    width: 100%;
    justify-content: center;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>
