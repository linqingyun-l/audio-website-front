import request from '../utils/request'

export const adminLogin = (data) => {
  return request({
    url: '/admin/login',
    method: 'POST',
    data: {
      email: data.email,
      password: data.password
    }
  })
}

export const adminLogout = () => {
  return request.get('/admin/logout')
}

export const getAdminInfo = () => {
  return request.get('/admin/getAdminInfo')
}

// 获取管理员列表
export const getAdminList = () => {
  return request.get('/admin/getAdminList')
}

// 增加管理员
export const addAdmin = (data) => {
  return request({
    url: '/admin/addAdmin',
    method: 'POST',
    data
  })
}

// 禁用管理员
export const disableAdmin = (adminId) => {
  return request({
    url: '/admin/disableAdmin',
    method: 'POST',
    params: { adminId }
  })
}

// 启用管理员
export const enableAdmin = (adminId) => {
  return request({
    url: '/admin/enableAdmin',
    method: 'POST',
    params: { adminId }
  })
}

export const getUserList = () => {
  return request.get('/admin/getUserList')
}

export const disableUser = (userId) => {
  return request({
    url: '/admin/disableUser',
    method: 'POST',
    params: { userId }
  })
}

export const enableUser = (userId) => {
  return request({
    url: '/admin/enableUser',
    method: 'POST',
    params: { userId }
  })
}
