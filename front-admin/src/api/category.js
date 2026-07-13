import request from '../utils/request'

export const getAllCategory = () => {
  return request.get('/categoryInfo/getAllCategory')
}

export const addCategory = (data) => {
  return request({
    url: '/categoryInfo/addCategory',
    method: 'POST',
    data
  })
}

export const deleteCategory = (categoryId) => {
  return request({
    url: '/categoryInfo/deleteCategory',
    method: 'DELETE',
    params: { categoryId }
  })
}

export const updateCategory = (data) => {
  return request({
    url: '/categoryInfo/updateCategory',
    method: 'PUT',
    data
  })
}
