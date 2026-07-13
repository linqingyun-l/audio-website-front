import request from '../utils/request'

// 管理员获取评论列表（支持按视频ID筛选，分页，每页最多15条）
export const getAdminCommentList = (params) => {
  return request({
    url: '/admin/getCommentList',
    method: 'GET',
    params
  })
}

// 管理员删除评论
export const adminDeleteComment = (commentId) => {
  return request({
    url: '/admin/deleteComment',
    method: 'DELETE',
    params: { commentId }
  })
}

// 管理员置顶评论
export const adminTopComment = (commentId) => {
  return request({
    url: '/admin/topComment',
    method: 'POST',
    params: { commentId }
  })
}

// 管理员取消置顶评论
export const adminCancelTopComment = (commentId) => {
  return request({
    url: '/admin/cancelTopComment',
    method: 'POST',
    params: { commentId }
  })
}
