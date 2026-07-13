import request from '../utils/request'

/**
 * 获取视频评论列表（树形结构，顶级评论分页，子评论按时间升序）
 * POST /videoComment/getVideoCommentList
 * Body: { videoId, orderType (0=时间排序 1=点赞排序), pageNum, pageSize }
 * 返回: List<VideoCommentVO>（顶级评论带 children 数组）
 */
export const getVideoCommentList = (data) => {
  return request({
    url: '/videoComment/getVideoCommentList',
    method: 'POST',
    data: {
      videoId: data.videoId,
      orderType: data.orderType ?? 0,
      pageNum: data.pageNum ?? 1,
      pageSize: data.pageSize ?? 20
    }
  })
}

/**
 * 添加视频评论
 * POST /videoComment/addVideoComment
 * Params: videoId, context, replayCommentId (可选), imgPath (可选)
 */
export const addVideoComment = (data) => {
  const params = new URLSearchParams()
  params.append('videoId', String(data.videoId))
  params.append('context', data.context)
  if (data.replayCommentId != null) {
    params.append('replayCommentId', String(data.replayCommentId))
  }
  if (data.imgPath) {
    params.append('imgPath', data.imgPath)
  }
  return request({
    url: '/videoComment/addVideoComment',
    method: 'POST',
    params,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })
}

/**
 * 评论点赞/踩操作（toggle）
 * POST /videoComment/actionComment
 * Params: commentId, actionType (0=点赞, 1=踩)
 */
export const actionComment = (commentId, actionType) => {
  const params = new URLSearchParams()
  params.append('commentId', String(commentId))
  params.append('actionType', String(actionType))
  return request({
    url: '/videoComment/actionComment',
    method: 'POST',
    params,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })
}

/**
 * 置顶/取消置顶评论（toggle）
 * POST /videoComment/topComment
 * Params: commentId
 * 后端逻辑：若已置顶则取消置顶，若未置顶则置顶（需为视频UP主）
 */
export const topComment = (commentId) => {
  const params = new URLSearchParams()
  params.append('commentId', String(commentId))
  return request({
    url: '/videoComment/topComment',
    method: 'POST',
    params,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })
}

/**
 * 获取视频在线观看人数
 * GET /videoComment/getOnlineCount
 * Params: fileId, deviceId
 * 后端基于 Redis 心跳机制，前端需每 ~5 秒轮询一次
 */
export const getOnlineCount = (fileId, deviceId) => {
  return request({
    url: '/videoComment/getOnlineCount',
    method: 'GET',
    params: { fileId, deviceId }
  })
}
