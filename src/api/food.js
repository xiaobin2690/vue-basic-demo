import request from './index'

export const getFoodList = (params) => {
  return request({
    url: '/food/list',
    method: 'get',
    params
  })
}

export const addFood = (data) => {
  return request({
    url: '/food/add',
    method: 'post',
    data
  })
}

export const updateFood = (id, data) => {
  return request({
    url: `/food/update/${id}`,
    method: 'put',
    data
  })
}

export const deleteFood = (id) => {
  return request({
    url: `/food/delete/${id}`,
    method: 'delete'
  })
}

export const getFoodCategories = () => {
  return request({
    url: '/food/categories',
    method: 'get'
  })
}