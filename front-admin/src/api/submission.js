import request from '../utils/request'

export const getPendingSubmissions = (params = {}) => {
  return request({
    url: '/videoDetail/getPendingSubmissions',
    method: 'GET',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10
    }
  })
}

export const getSubmissionDetail = (videoId) => {
  return request({
    url: '/userSubmission/detail/' + videoId,
    method: 'GET'
  })
}

export const auditVideo = (data) => {
  return request({
    url: '/videoDetail/auditVideo',
    method: 'POST',
    data
  })
}

export const getVideoFiles = (videoId) => {
  return request({
    url: '/videoDetail/getVideoFiles',
    method: 'GET',
    params: { videoId }
  })
}
