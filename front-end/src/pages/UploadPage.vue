<template>
  <div class="creator-center">
    <!-- 顶部导航栏 -->
    <header class="top-nav">
      <div class="nav-left">
        <span class="nav-title">创作中心</span>
        <span class="nav-divider">|</span>
        <a href="/" class="nav-link">主站</a>
      </div>
    </header>

    <!-- 主内容区 - 三栏布局 -->
    <main class="main-content">
      <!-- 左侧图片 -->
      <div class="side-image left-image">
        <img src="/static/投稿左logo.webp" alt="left" />
      </div>

      <!-- 中间上传区域 -->
      <div class="upload-container">
        <!-- 上传规格提示 -->
        <div class="upload-tips">
          <span class="tip-item">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path
                d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z" />
            </svg>
            视频大小
          </span>
          <span class="tip-item">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z" />
            </svg>
            视频格式
          </span>
          <span class="tip-item">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path
                d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14zM9 8l7 4-7 4V8z" />
            </svg>
            视频分辨率
          </span>
          <span class="tip-extra">
            <a-tag color="blue" size="small">①</a-tag>
            大于100MB自动分片上传
          </span>
        </div>

        <!-- 上传区域 -->
        <div class="upload-zone" :class="{ 'drag-over': isDragOver }" @dragover.prevent="isDragOver = true"
          @dragleave="isDragOver = false" @drop.prevent="handleDrop" @click="triggerFileInput">
          <input ref="fileInputRef" type="file" accept="video/*,audio/*" multiple style="display: none"
            @change="handleFileChange" />

          <div v-if="uploadList.length === 0" class="upload-placeholder">
            <div class="upload-icon">
              <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
                <path
                  d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
              </svg>
            </div>
            <h3 class="upload-title">点击上传或将视频拖拽到此区域</h3>
            <p class="upload-hint">支持多个视频上传，大于100MB将自动分片</p>
          </div>
        </div>

        <!-- 上传列表 -->
        <div v-if="uploadList.length > 0" class="upload-list">
          <div v-for="(item, index) in uploadList" :key="item.id" class="upload-item">
            <div class="upload-item-header">
              <div class="upload-item-info">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#FB7299">
                  <path
                    d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z" />
                </svg>
                <span class="upload-item-name">{{ item.name }}</span>
                <span class="upload-item-size">{{ formatFileSize(item.size) }}</span>
              </div>
              <div class="upload-item-actions">
                <span v-if="item.status === 'uploading'" class="upload-type-badge">分片上传</span>
                <span v-else-if="item.status === 'direct'" class="upload-type-badge direct">直传</span>
                <button class="remove-btn" @click.stop="removeFile(index)" :disabled="item.status === 'uploading'">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path
                      d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- 进度条 -->
            <div class="upload-progress-wrapper">
              <div class="upload-progress-bar">
                <div class="upload-progress-fill" :style="{ width: item.progress + '%' }"></div>
              </div>
              <div class="upload-progress-text">
                <span v-if="item.status === 'pending'">等待上传</span>
                <span v-else-if="item.status === 'uploading'">上传中... {{ item.progress }}%</span>
                <span v-else-if="item.status === 'direct'">上传中... {{ item.progress }}%</span>
                <span v-else-if="item.status === 'merging'">合并中... {{ item.progress }}%</span>
                <span v-else-if="item.status === 'completed'" class="success-text">上传完成</span>
                <span v-else-if="item.status === 'error'" class="error-text">上传失败</span>
                <button v-if="item.status === 'uploading'" class="pause-btn" @click="pauseUpload(index)">暂停</button>
                <button v-if="item.status === 'paused'" class="resume-btn" @click="resumeUpload(index)">继续</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 规格说明 -->
        <div class="upload-specs">
          <div class="spec-item">
            <span class="spec-label">视频大小限制</span>
            <span class="spec-value">16G以内，时长10小时以内</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">推荐格式</span>
            <span class="spec-value">MP4 / MOV / MKV，转码更快、过审更顺利</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">推荐分辨率</span>
            <span class="spec-value">1080P、4K，高分辨率更清晰流畅</span>
          </div>
        </div>
      </div>

      <!-- 右侧图片 -->
      <div class="side-image right-image">
        <img src="/static/投稿右logo.jpeg" alt="right" />
      </div>
    </main>

    <!-- 右侧扩展信息面板（条件渲染） -->
    <transition name="slide">
      <div v-if="showDetailPanel" class="detail-panel">
        <div class="panel-header">
          <h3>作品信息</h3>
          <button class="panel-close" @click="showDetailPanel = false">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path
                d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>

        <div class="panel-body">
          <!-- 封面上传 -->
          <div class="form-group">
            <label class="form-label">封面</label>
            <div class="cover-upload" :class="{ 'has-cover': coverPreview }" @click="triggerCoverInput">
              <input ref="coverInputRef" type="file" accept="image/*" style="display: none"
                @change="handleCoverChange" />
              <img v-if="coverPreview" :src="coverPreview" class="cover-preview-img" />
              <div v-else class="cover-placeholder">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                </svg>
                <span>上传封面</span>
              </div>
            </div>
          </div>

          <!-- 标题 -->
          <div class="form-group">
            <label class="form-label">标题 <span class="required">*</span></label>
            <a-input v-model:value="videoForm.title" placeholder="请输入标题" :maxlength="80" show-count />
          </div>

          <!-- 简介 -->
          <div class="form-group">
            <label class="form-label">简介</label>
            <a-textarea v-model:value="videoForm.introduction" placeholder="请输入视频简介" :rows="3" :maxlength="500"
              show-count />
          </div>

          <!-- 分类 -->
          <div class="form-group">
            <label class="form-label">分类 <span class="required">*</span></label>
            <a-select v-model:value="videoForm.categoryId" placeholder="请选择分类" style="width: 100%">
              <a-select-option v-for="cat in parentCategories" :key="cat.categoryId" :value="cat.categoryId">
                {{ cat.categoryName }}
              </a-select-option>
            </a-select>
          </div>

          <!-- 标签 -->
          <div class="form-group">
            <label class="form-label">标签</label>
            <div class="tags-container">
              <a-tag v-for="(tag, index) in videoForm.tags" :key="index" closable @close="removeTag(index)">
                {{ tag }}
              </a-tag>
              <input v-if="videoForm.tags.length < 10" v-model="tagInput" class="tag-input" placeholder="回车添加标签"
                @keyup.enter="addTag" />
            </div>
          </div>

          <!-- 投稿类型 -->
          <div class="form-group">
            <label class="form-label">投稿类型</label>
            <a-radio-group v-model:value="videoForm.postType">
              <a-radio :value="0">自制</a-radio>
              <a-radio :value="1">转载</a-radio>
            </a-radio-group>
          </div>

          <!-- 原资源说明 -->
          <div class="form-group" v-if="videoForm.postType === 1">
            <label class="form-label">原资源说明</label>
            <a-input v-model:value="videoForm.originInfo" placeholder="请输入原资源链接或说明" />
          </div>

          <!-- 互动设置 -->
          <div class="form-group">
            <label class="form-label">互动设置</label>
            <div class="interaction-options">
              <a-radio-group v-model:value="videoForm.interaction">
                <a-radio value="1">开启弹幕和评论</a-radio>
                <a-radio value="0">关闭弹幕和评论</a-radio>
              </a-radio-group>
            </div>
          </div>

          <!-- 已上传视频数 -->
          <div class="form-group" v-if="uploadList.length > 0">
            <label class="form-label">已上传 {{ uploadedCount }} / {{ uploadList.length }} 个视频</label>
            <a-progress :percent="Math.round((uploadedCount / uploadList.length) * 100)" :show-info="true" />
          </div>

          <!-- 提交按钮 -->
          <div class="form-actions">
            <a-button @click="saveDraft">保存草稿</a-button>
            <a-button type="primary" :loading="submitting" @click="handleSubmit">提交投稿</a-button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getAllCategory } from '@/api/category'
import {
  uploadSingle,
  getUploadProgress,
  uploadVideoChunk,
  uploadCover,
  submitVideo,
  mergeChunks
} from '@/api/upload'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

// 文件输入
const fileInputRef = ref(null)
const coverInputRef = ref(null)
const coverFile = ref(null)
const coverPreview = ref('')
const isDragOver = ref(false)
const showDetailPanel = ref(false)

// 上传列表
const uploadList = ref([])
const CHUNK_SIZE = 5 * 1024 * 1024 // 5MB
const SIZE_THRESHOLD = 100 * 1024 * 1024 // 100MB

// 提交状态
const submitting = ref(false)

// 表单数据
const videoForm = reactive({
  title: '',
  introduction: '',
  categoryId: null,
  tags: [],
  postType: 0,
  originInfo: '',
  interaction: '1'
})

const tagInput = ref('')

// 分类数据
const parentCategories = ref([])

// 计算属性
const uploadedCount = computed(() => {
  return uploadList.value.filter(item => item.status === 'completed').length
})

// 初始化
onMounted(async () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    const categories = await getAllCategory()
    parentCategories.value = categories || []
  } catch (e) {
    parentCategories.value = []
  }
})

// 文件选择
const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileChange = (e) => {
  const files = Array.from(e.target.files)
  if (files.length > 0) {
    addFilesToList(files)
  }
  e.target.value = '' // 清空 input 以便再次选择相同文件
}

const handleDrop = (e) => {
  isDragOver.value = false
  const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('video/') || f.type.startsWith('audio/'))
  if (files.length > 0) {
    addFilesToList(files)
  }
}

const addFilesToList = (files) => {
  files.forEach(file => {
    const isChunked = file.size > SIZE_THRESHOLD
    const fileItem = {
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      file: file,
      status: 'pending',
      progress: 0,
      uploadId: null,
      uploadedPath: null,
      isChunked: isChunked,
      currentChunk: 0,
      totalChunks: Math.ceil(file.size / CHUNK_SIZE),
      duration: 0
    }
    // 获取视频时长
    if (file.type.startsWith('video/')) {
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.onloadedmetadata = () => {
        fileItem.duration = Math.round(video.duration)
        URL.revokeObjectURL(video.src)
      }
      video.src = URL.createObjectURL(file)
    } else if (file.type.startsWith('audio/')) {
      const audio = document.createElement('audio')
      audio.preload = 'metadata'
      audio.onloadedmetadata = () => {
        fileItem.duration = Math.round(audio.duration)
        URL.revokeObjectURL(audio.src)
      }
      audio.src = URL.createObjectURL(file)
    }
    uploadList.value.push(fileItem)
  })
  showDetailPanel.value = true
  startUploads()
}

const removeFile = (index) => {
  const item = uploadList.value[index]
  if (item.status === 'uploading') {
    message.warning('正在上传中，无法删除')
    return
  }
  uploadList.value.splice(index, 1)
  if (uploadList.value.length === 0) {
    showDetailPanel.value = false
  }
}

// 开始上传所有待处理的视频
const startUploads = async () => {
  const pendingItems = uploadList.value.filter(item => item.status === 'pending')
  for (const item of pendingItems) {
    await uploadFile(item)
  }
}

// 上传单个文件
const uploadFile = async (item) => {
  try {
    if (item.isChunked) {
      // 分片上传
      item.status = 'uploading'
      item.uploadId = await getUploadProgress(item.name, item.totalChunks)

      for (let i = item.currentChunk; i < item.totalChunks; i++) {
        if (item.status === 'paused') break

        const start = i * CHUNK_SIZE
        const end = Math.min(start + CHUNK_SIZE, item.size)
        const chunk = item.file.slice(start, end)

        const formData = new FormData()
        formData.append('file', chunk)
        formData.append('chunkIndex', i)
        formData.append('uploadId', item.uploadId)

        await uploadVideoChunk(formData)
        item.currentChunk = i + 1
        item.progress = Math.round(((i + 1) / item.totalChunks) * 100)
      }

      if (item.status !== 'paused') {
        // 合并分片
        item.status = 'merging'
        item.progress = 100
        const mergedPath = await mergeChunks(item.uploadId)
        item.uploadedPath = mergedPath
        item.status = 'completed'
        message.success(`${item.name} 上传完成`)
      }
    } else {
      // 直接上传
      item.status = 'direct'
      item.progress = 50
      const result = await uploadSingle(item.file)
      item.uploadedPath = result
      item.progress = 100
      item.status = 'completed'
      message.success(`${item.name} 上传完成`)
    }
  } catch (e) {
    console.error('上传失败:', e)
    item.status = 'error'
    message.error(`${item.name} 上传失败`)
  }
}

// 暂停上传
const pauseUpload = (index) => {
  const item = uploadList.value[index]
  if (item.status === 'uploading' && item.isChunked) {
    item.status = 'paused'
    message.info('已暂停上传')
  }
}

// 继续上传
const resumeUpload = (index) => {
  const item = uploadList.value[index]
  if (item.status === 'paused') {
    item.status = 'uploading'
    uploadFile(item)
  }
}

// 封面上传
const triggerCoverInput = () => {
  coverInputRef.value?.click()
}

const handleCoverChange = async (e) => {
  const file = e.target.files[0]
  if (file) {
    coverFile.value = file
    coverPreview.value = URL.createObjectURL(file)

    try {
      const coverPath = await uploadCover(file)
      videoForm.coverPath = coverPath
      message.success('封面上传成功')
    } catch (e) {
      message.error('封面上传失败')
    }
  }
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}

// 标签操作
const addTag = () => {
  const tag = tagInput.value.trim()
  if (tag && !videoForm.tags.includes(tag) && videoForm.tags.length < 10) {
    videoForm.tags.push(tag)
    tagInput.value = ''
  }
}

const removeTag = (index) => {
  videoForm.tags.splice(index, 1)
}

// 保存草稿
const saveDraft = () => {
  message.info('草稿保存功能开发中')
}

// 提交投稿
const handleSubmit = async () => {
  if (uploadList.value.length === 0) {
    message.warning('请选择要上传的文件')
    return
  }
  if (!videoForm.title.trim()) {
    message.warning('请输入标题')
    return
  }
  if (!videoForm.categoryId) {
    message.warning('请选择分类')
    return
  }
  if (uploadedCount.value < uploadList.value.length) {
    message.warning('还有视频正在上传或上传失败')
    return
  }

  submitting.value = true
  try {
    // 构建UploadVideoDetails基本信息
    const uploadVideoDetails = {
      videoName: videoForm.title,
      videoCover: videoForm.coverPath || '',
      introduction: videoForm.introduction,
      categoryId: videoForm.categoryId,
      tags: videoForm.tags.join(','),
      postType: videoForm.postType,
      originInfo: videoForm.originInfo,
      interaction: videoForm.interaction
    }

    // 构建上传视频列表 - UploadVideoDetailsFile数组
    const uploadVideosList = uploadList.value
      .filter(item => item.status === 'completed')
      .map((item, index) => ({
        uploadId: item.uploadId || '',
        fileName: item.name,
        fileSize: item.size,
        filePath: item.uploadedPath,
        fileIndex: index,
        duration: item.duration || 0,
        userId: null, // 后端会从session获取
        videoId: null, // 后端生成
        updateType: 0,
        transferResult: 0
      }))

    await submitVideo(uploadVideoDetails, JSON.stringify(uploadVideosList))

    message.success('投稿成功，请耐心等待审核')
    router.push('/user/profile')
  } catch (e) {
    message.error('投稿提交失败')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* 全局布局 */
.creator-center {
  min-height: 100vh;
  background-image: url('/static/投稿背景图.jpg');
  background-size: cover;
  background-position: center;
}

/* 顶部导航栏 */
.top-nav {
  height: 80px;
  background-image: url('/static/投稿顶部栏.jpg');
  background-size: cover;
  background-position: center top;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-title {
  font-size: 22px;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 1px 0 #ff6b9d, 0 2px 0 #ff5c8d, 0 3px 0 #ff4d7f, 0 4px 8px rgba(255, 75, 127, 0.5), 0 0 20px rgba(255, 107, 157, 0.4);
  letter-spacing: 1px;
}

.nav-divider {
  font-size: 22px;
  font-weight: 300;
  color: #ffb7d1;
  text-shadow: 0 0 10px rgba(255, 107, 157, 0.6);
}

.nav-link {
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  text-decoration: none;
  text-shadow: 0 1px 0 #7eccee, 0 2px 0 #5bbde3, 0 3px 0 #3caad8, 0 4px 8px rgba(0, 161, 214, 0.4), 0 0 15px rgba(0, 161, 214, 0.3);
  letter-spacing: 1px;
}

.nav-link:hover {
  color: #00d4ff;
  text-shadow: 0 1px 0 #00d4ff, 0 2px 0 #00c4f0, 0 0 20px rgba(0, 212, 255, 0.6);
}

/* 主内容区 */
.main-content {
  flex: 1;
  padding: 24px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 24px;
  background-image: url('/static/投稿背景图.jpg');
  background-repeat: no-repeat;
  background-size: cover;
  min-height: calc(100vh - 80px);
}

.upload-container {
  flex: 1;
  max-width: 800px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 24px;
}

/* 两侧图片 */
.side-image {
  width: 300px;
  height: 90vh;
  display: flex;
  align-items: stretch;
  justify-content: center;
}

.side-image img {
  max-width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.left-image {
  margin-right: 8px;
}

.right-image {
  margin-left: 8px;
}

/* 上传提示 */
.upload-tips {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f4f5f7;
  border-radius: 8px;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #61666d;
}

.tip-extra {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  font-size: 12px;
  color: #9499a0;
}

/* 上传区域 */
.upload-zone {
  border: 2px dashed #e3e5e7;
  border-radius: 12px;
  padding: 60px 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafafa;
}

.upload-zone:hover {
  border-color: #00a1d6;
  background: #f0f9fc;
}

.upload-zone.drag-over {
  border-color: #00a1d6;
  background: #e0f4fc;
  transform: scale(1.01);
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.upload-icon {
  color: #9499a0;
}

.upload-title {
  font-size: 16px;
  font-weight: 500;
  color: #61666d;
  margin: 0;
}

.upload-hint {
  font-size: 14px;
  color: #9499a0;
  margin: 0;
}

/* 上传列表 */
.upload-list {
  margin-top: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.upload-item {
  background: #f4f5f7;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
}

.upload-item:last-child {
  margin-bottom: 0;
}

.upload-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.upload-item-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.upload-item-name {
  font-size: 14px;
  font-weight: 500;
  color: #18191c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 300px;
}

.upload-item-size {
  font-size: 12px;
  color: #9499a0;
  flex-shrink: 0;
}

.upload-item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-type-badge {
  font-size: 10px;
  padding: 2px 6px;
  background: #00a1d6;
  color: white;
  border-radius: 4px;
}

.upload-type-badge.direct {
  background: #71d4b4;
}

.remove-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #9499a0;
  cursor: pointer;
  border-radius: 4px;
}

.remove-btn:hover {
  background: white;
  color: #fb7299;
}

.remove-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 进度条 */
.upload-progress-wrapper {
  margin-top: 8px;
}

.upload-progress-bar {
  height: 6px;
  background: #e3e5e7;
  border-radius: 3px;
  overflow: hidden;
}

.upload-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #00a1d6 0%, #fb7299 100%);
  transition: width 0.3s;
}

.upload-progress-text {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  color: #61666d;
}

.success-text {
  color: #71d4b4;
}

.error-text {
  color: #fb7299;
}

.pause-btn,
.resume-btn {
  font-size: 12px;
  padding: 2px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.pause-btn {
  background: #9499a0;
  color: white;
}

.pause-btn:hover {
  background: #61666d;
}

.resume-btn {
  background: #00a1d6;
  color: white;
}

.resume-btn:hover {
  background: #0090bb;
}

/* 规格说明 */
.upload-specs {
  margin-top: 24px;
  padding: 16px;
  background: #f4f5f7;
  border-radius: 8px;
}

.spec-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
}

.spec-item:last-child {
  margin-bottom: 0;
}

.spec-label {
  font-size: 12px;
  color: #61666d;
  flex-shrink: 0;
}

.spec-value {
  font-size: 12px;
  color: #18191c;
}

/* 详情面板 */
.detail-panel {
  width: 380px;
  background: rgba(255, 255, 255, 0.98);
  border-radius: 8px;
  position: fixed;
  top: 80px;
  right: 0;
  bottom: 0;
  overflow-y: auto;
  box-shadow: -2px 0 12px rgba(0, 0, 0, 0.08);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e3e5e7;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #18191c;
}

.panel-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #9499a0;
  cursor: pointer;
  border-radius: 8px;
}

.panel-close:hover {
  background: #f4f5f7;
  color: #18191c;
}

.panel-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #18191c;
}

.required {
  color: #fb7299;
}

/* 封面上传 */
.cover-upload {
  width: 160px;
  height: 100px;
  border: 1px dashed #e3e5e7;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
}

.cover-upload:hover {
  border-color: #00a1d6;
}

.cover-upload.has-cover {
  border-style: solid;
  border-color: transparent;
}

.cover-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #9499a0;
  font-size: 12px;
}

.cover-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 分类选择 */
.category-select {
  display: flex;
  gap: 8px;
}

/* 标签 */
.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px;
  background: #f4f5f7;
  border-radius: 8px;
  min-height: 42px;
}

.tag-input {
  flex: 1;
  min-width: 100px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #18191c;
  outline: none;
}

/* 提交按钮 */
.form-actions {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #e3e5e7;
}

.form-actions .ant-btn {
  flex: 1;
}

/* 过渡动画 */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
</style>