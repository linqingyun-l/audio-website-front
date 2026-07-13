import request from '../utils/request'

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

export const getVideoById = (videoId) => {
  return request({
    url: '/video/getVideoById',
    method: 'GET',
    params: { videoId }
  })
}

export const getVideoBatch = (videoId) => {
  return request({
    url: '/video/getVideoBatch',
    method: 'GET',
    params: { videoId }
  })
}

export const recommendVideo = (videoId) => {
  return request({
    url: '/admin/recommendVideo',
    method: 'POST',
    params: { videoId }
  })
}

export const getAllApprovedVideo = (params = {}) => {
  return request({
    url: '/video/getAllApprovedVideo',
    method: 'GET',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      sortField: params.sortField || undefined,
      sortOrder: params.sortOrder || undefined
    }
  })
}

export const searchVideoByName = (params = {}) => {
  return request({
    url: '/video/searchVideoByName',
    method: 'GET',
    params: {
      videoName: params.videoName || undefined,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      sortField: params.sortField || undefined,
      sortOrder: params.sortOrder || undefined
    }
  })
}

export const cancelRecommendVideo = (videoId) => {
  return request({
    url: '/admin/cancelRecommendVideo',
    method: 'POST',
    params: { videoId }
  })
}
