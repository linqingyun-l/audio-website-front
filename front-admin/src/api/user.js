import request from '../utils/request'

export const userLogin = (data) => {
  return request({
    url: '/user/login',
    method: 'POST',
    data: {
      email: data.email,
      password: data.password
    },
    params: { captcha: data.captcha }
  })
}

export const userLogout = () => {
  return request.get('/user/logout')
}

export const getUserInfo = () => {
  return request.get('/user/getUserInfo')
}

export const getCaptcha = (email) => {
  return request({
    url: '/user/getCaptcha',
    method: 'POST',
    params: { userEmail: email }
  })
}

export const getUserList = () => {
  return request.get('/user/getUserList')
}

export const disableUser = (userId) => {
  return request({
    url: '/user/disableUser',
    method: 'POST',
    params: { userId }
  })
}

export const enableUser = (userId) => {
  return request({
    url: '/user/enableUser',
    method: 'POST',
    params: { userId }
  })
}
