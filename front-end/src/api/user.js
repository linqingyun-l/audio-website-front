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

export const userRegister = (data) => {
  return request.post('/user/register', data)
}

export const userLogout = () => {
  return request.get('/user/logout')
}

export const getUserInfo = () => {
  return request.get('/user/getUserInfo')
}

export const getUserInfoById = (userId) => {
  return request({
    url: '/user/getUserInfoById',
    method: 'GET',
    params: { userId }
  })
}

export const getCaptcha = (email) => {
  return request({
    url: '/user/getCaptcha',
    method: 'POST',
    params: { userEmail: email }
  })
}

export const checkCaptcha = (email, captcha) => {
  return request({
    url: '/user/checkCaptcha',
    method: 'POST',
    params: { userEmail: email, captcha }
  })
}

export const updateUserInfo = (data) => {
  return request.put('/user/updateUserInfo', data)
}