import request from '../utils/request'

// 直接上传单个视频（不拆分，用于小文件≤100MB）
export const uploadSingle = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/file/uploadSingle',
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  })
}

// 获取上传进度（初始化分片上传）
export const getUploadProgress = (fileName, chunks) => {
  return request({
    url: '/file/getUploadProgress',
    method: 'GET',
    params: { fileName, chunks }
  })
}

// 上传视频分片
export const uploadVideoChunk = (formData) => {
  return request({
    url: '/file/upload',
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  })
}

// 删除视频（取消上传）
export const deleteVideo = (uploadId) => {
  return request.delete('/file/delete', { params: { fileName: uploadId } })
}

// 获取最大分片数
export const getMaxChunks = () => {
  return request.get('/file/getMaxChunks')
}

// 合并视频分片
export const mergeChunks = (uploadId) => {
  return request.post('/file/mergeChunks', null, {
    params: { uploadId }
  })
}

// 上传封面
export const uploadCover = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/file/uploadCover',
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  })
}

// 上传头像
export const uploadAvatar = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/file/uploadAvatar',
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  })
}

// 上传评论图片
export const uploadCommentImg = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/file/uploadCommentImg',
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  })
}

// 提交投稿（data为body, uploadVideosList为query参数JSON字符串）
export const submitVideo = (data, uploadVideosList) => {
  return request({
    url: '/userSubmission/submit',
    method: 'POST',
    data: data,
    params: { uploadVideosList }
  })
}

// 获取用户投稿列表
export const getUserSubmissions = () => {
  return request.get('/userSubmission/list')
}

// 获取投稿详情
export const getSubmissionDetail = (videoId) => {
  return request.get(`/userSubmission/detail/${videoId}`)
}

// 更新投稿（仅待审核状态可更新）
export const updateSubmission = (data) => {
  return request({
    url: '/userSubmission/update',
    method: 'PUT',
    data: data
  })
}

// 删除投稿
export const deleteSubmission = (videoId) => {
  return request.delete(`/userSubmission/delete/${videoId}`)
}
