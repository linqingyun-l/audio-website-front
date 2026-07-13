import request from '@/utils/request'

/**
 * 添加用户操作（点赞、投币、收藏）
 * @param {Object} data - { userId, videoId, actionType, actionCount }
 * actionType: 2=点赞, 3=收藏, 4=投币
 */
export function addUserAction(data) {
  return request({
    url: '/userAction/addUserAction',
    method: 'post',
    data
  })
}

/**
 * 获取当前用户对视频的操作状态
 * @param {number} videoId
 */
export function getUserAction(videoId) {
  return request({
    url: '/userAction/getUserAction',
    method: 'get',
    params: { videoId }
  })
}

/**
 * 获取用户收藏视频列表
 * GET /userAction/getUserCollectVideoList
 * @param {number} userId
 */
export function getUserCollectVideoList(userId) {
  return request({
    url: '/userAction/getUserCollectVideoList',
    method: 'get',
    params: { userId }
  })
}
