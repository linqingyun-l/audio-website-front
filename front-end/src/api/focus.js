import request from '../utils/request'

/**
 * 关注用户
 * POST /userFocus/addUserFocus
 * Query: userId, focusUserId
 */
export const addUserFocus = (userId, focusUserId) => {
  return request({
    url: '/userFocus/addUserFocus',
    method: 'POST',
    params: { userId, focusUserId }
  })
}

/**
 * 取消关注
 * POST /userFocus/cancelUserFocus
 * Query: userId, focusUserId
 */
export const cancelUserFocus = (userId, focusUserId) => {
  return request({
    url: '/userFocus/cancelUserFocus',
    method: 'POST',
    params: { userId, focusUserId }
  })
}

/**
 * 获取用户关注列表
 * POST /userFocus/getUserFocusList
 * Query: userId
 * 返回 List<UserInfoVO>
 */
export const getUserFocusList = (userId) => {
  return request({
    url: '/userFocus/getUserFocusList',
    method: 'POST',
    params: { userId }
  })
}
