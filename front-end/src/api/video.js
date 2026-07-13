import request from '../utils/request'
import axios from 'axios'

/**
 * 获取热门/推荐视频（分页）
 * GET /video/getHotVideo
 * Query: pageNum, pageSize, sortField, sortOrder
 */
export const getHotVideo = (params = {}) => {
  return request({
    url: '/video/getHotVideo',
    method: 'GET',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 20,
      sortField: params.sortField || undefined,
      sortOrder: params.sortOrder || undefined
    }
  })
}

/**
 * 通过分类查找对应的视频（分页）
 * GET /video/getVideoByCategory
 * Query: categoryId, pageNum, pageSize, sortField, sortOrder
 */
export const getVideoByCategory = (params = {}) => {
  return request({
    url: '/video/getVideoByCategory',
    method: 'GET',
    params: {
      categoryId: params.categoryId,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 20,
      sortField: params.sortField || undefined,
      sortOrder: params.sortOrder || undefined
    }
  })
}

/**
 * 通过视频ID查找对应的视频
 * GET /video/getVideoById
 * Query: videoId
 */
export const getVideoById = (videoId) => {
  return request({
    url: '/video/getVideoById',
    method: 'GET',
    params: { videoId }
  })
}

/**
 * 获取视频集的批次（分P/分集列表）
 * GET /video/getVideoBatch
 * Query: videoId
 */
export const getVideoBatch = (videoId) => {
  return request({
    url: '/video/getVideoBatch',
    method: 'GET',
    params: { videoId }
  })
}

/**
 * 获取视频详情文件列表
 * GET /videoDetailFile/getVideoDetailFile
 * Query: videoId
 */
export const getVideoDetailFile = (videoId) => {
  return request({
    url: '/videoDetailFile/getVideoDetailFile',
    method: 'GET',
    params: { videoId }
  })
}

/**
 * 获取最新发布视频（分页）
 * GET /video/getNewVideo
 * Query: pageNum, pageSize, sortField, sortOrder
 */
export const getNewVideo = (params = {}) => {
  return request({
    url: '/video/getNewVideo',
    method: 'GET',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 20,
      sortField: params.sortField || undefined,
      sortOrder: params.sortOrder || undefined
    }
  })
}

/**
 * 通过用户ID查找对应的视频合集（分页）
 * GET /video/getVideoByUserId
 * Query: userId, pageNum, pageSize
 */
export const getVideoByUserId = (params = {}) => {
  return request({
    url: '/video/getVideoByUserId',
    method: 'GET',
    params: {
      userId: params.userId,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 20
    }
  })
}

/**
 * 获取视频弹幕列表
 * GET /videoBarrage/getVideoBarrage
 * Query: videoID, fileId
 */
export const getVideoBarrage = (videoID, fileId) => {
  return request({
    url: '/videoBarrage/getVideoBarrage',
    method: 'GET',
    params: { videoID, fileId }
  })
}

/**
 * 发送视频弹幕
 * POST /videoBarrage/addVideoBarrage
 * Body: { videoId, fileId, userId, text, mode, color, time }
 */
export const addVideoBarrage = (data) => {
  return request({
    url: '/videoBarrage/addVideoBarrage',
    method: 'POST',
    data
  })
}

/**
 * 获取视频TS文件（视频流播放）
 * POST /video/getVideoTs
 * Query: videoID, fileId
 * 注意：此接口直接返回二进制流，不经过BaseResponse包装，需使用原始axios
 * videoID 和 fileId 作为 String 传递，避免大整数精度丢失
 */
export const getVideoTs = (videoID, fileId) => {
  const params = {
    videoID: String(videoID),
    fileId: String(fileId)
  }
  console.log('getVideoTs 请求参数:', params)
  return axios({
    url: '/api/video/getVideoTs',
    method: 'POST',
    params,
    responseType: 'blob'
  }).then(res => {
    console.log('getVideoTs 响应状态:', res.status, 'content-type:', res.headers['content-type'])
    // 检查响应是否为错误（后端异常时返回JSON，被blob包装）
    if (res.data && res.data.type === 'application/json') {
      return res.data.text().then(text => {
        console.error('getVideoTs 返回JSON错误:', text)
        const error = JSON.parse(text)
        return Promise.reject(new Error(error.message || '视频加载失败'))
      })
    }
    return res.data
  }).catch(err => {
    console.error('getVideoTs 网络错误:', err.message, err.response?.status, err.response?.data)
    return Promise.reject(err)
  })
}

/**
 * 更新视频互动设置（弹幕开关）
 * POST /video/updateVideoInteraction
 * Params: videoId, interaction (0=关闭, 1=开启)
 */
export const updateVideoInteraction = (videoId, interaction) => {
  const params = new URLSearchParams()
  params.append('videoId', String(videoId))
  params.append('interaction', String(interaction))
  return request({
    url: '/video/updateVideoInteraction',
    method: 'POST',
    params,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })
}

/**
 * 获取UP过审视频总数
 * GET /videoDetail/getApprovedVideoCount
 * Query: upId
 */
export const getApprovedVideoCount = (upId) => {
  return request({
    url: '/videoDetail/getApprovedVideoCount',
    method: 'GET',
    params: { upId }
  })
}

/**
 * 按关键词搜索过审视频（ES全文检索）
 * GET /video/searchVideoByName
 * Query: videoName, highlight, orderType, pageNum, pageSize
 */
export const searchVideoByName = (params = {}) => {
  return request({
    url: '/video/searchVideoByName',
    method: 'GET',
    params: {
      videoName: params.videoName || undefined,
      highlight: params.highlight || false,
      orderType: params.orderType !== undefined ? params.orderType : undefined,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 20
    }
  })
}
